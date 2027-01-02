from matching.batch_matcher import match_report_with_articles
from matching.deduplication import normalize_url

from services.geocoding_services import (
    geocode_location,
    reverse_geocode
)

from services.news_query_builder import build_news_queries

from services.news_services import (
    search_news,
    build_publication_window,
    NewsAPIError
)

from services.news_analysis_services import (
    select_news_candidates,
    analyze_news_articles
)


# =====================================================
# 1. RESOLVE ADMINISTRATIVE LOCATION
# =====================================================

def resolve_administrative_area(report):

    try:

        result = geocode_location(report.location) or {}

        area = result.get("administrative_area") or {}

        if any(
            area.get(key)
            for key in ("locality", "district", "state")
        ):
            return area, "completed"

    except Exception:
        pass

    latitude = getattr(report, "latitude", None)
    longitude = getattr(report, "longitude", None)

    # Use reverse geocoding as a fallback
    if latitude is not None and longitude is not None:

        try:

            result = reverse_geocode(latitude, longitude) or {}

            area = result.get("administrative_area") or {}

            if any(
                area.get(key)
                for key in ("locality", "district", "state")
            ):
                return area, "completed"

        except Exception:
            pass

    return {}, "unavailable"


# =====================================================
# 2. DETERMINE WHETHER SEARCH CAN STOP
# =====================================================

def sufficient_support(matching_result):

    publishers = {
        str(item["evidence_source"]).strip().casefold()

        for item in matching_result.get("article_matches", [])

        if (
            item.get("assessment") == "candidate_support"

            and item.get("duplicate_status") == "unique"

            and (item.get("time_match") or {}).get("status")
            in {"same_day", "within_window"}

            and item.get("evidence_source")
        )
    }

    return (
        len(publishers) >= 2

        and not matching_result.get(
            "potential_contradiction_count", 0
        )
    )


# =====================================================
# 3. PROGRESSIVE NEWS RETRIEVAL AND ANALYSIS
# =====================================================

def collect_progressive_news(
    report,
    analyses_per_scope=5,
    max_total_analyses=12
):

    if not 1 <= analyses_per_scope <= 100:
        raise ValueError("Invalid per-scope analysis limit.")

    if not 1 <= max_total_analyses <= 100:
        raise ValueError("Invalid total analysis limit.")

    area, geocoding_status = resolve_administrative_area(report)
    report_geocode = (
        {"administrative_area": area}
        if area
        else None
    )

    article_geocode_cache = {}

    plan = build_news_queries(
        report.disaster_type,
        report.location,
        area
    )

    published_from, published_to = build_publication_window(
        report.incident_time
    )

    search_stages = []

    analyzed = []
    failures = []

    seen_urls = set()

    retrieved_count = 0
    completed_stages = 0

    error = None
    stop_reason = "search_scopes_exhausted"

    matching_result = match_report_with_articles(report, [])

    # Execute each geographical search stage
    for index, scope in enumerate(plan):

        remaining = (
            max_total_analyses
            - len(analyzed)
            - len(failures)
        )

        if remaining <= 0:

            stop_reason = "analysis_budget_reached"
            break

        scopes_left = len(plan) - index

        # Reserve analysis capacity for broader searches
        stage_limit = min(
            analyses_per_scope,
            remaining,
            max(1, remaining // scopes_left)
        )

        stage = {
            **scope,
            "status": "pending"
        }

        search_stages.append(stage)

        # Retrieve candidate articles
        try:

            news = search_news(
                scope["query"],

                page_size=min(
                    100,
                    max(15, stage_limit * 3)
                ),

                published_from=published_from,
                published_to=published_to
            )

        except NewsAPIError as exc:

            error = str(exc)

            stage["status"] = "failed"
            stage["error"] = error

            stop_reason = "news_provider_failure"

            break

        except Exception as exc:

            error = (
                f"News retrieval failed: "
                f"{type(exc).__name__}"
            )

            stage["status"] = "failed"
            stage["error"] = error

            stop_reason = "news_provider_failure"

            break

        # Rank and deduplicate articles
        candidates = select_news_candidates(
            report,
            news["articles"],
            limit=stage_limit,
            search_location=scope["location"],
            seen_urls=seen_urls
        )

        retrieved_count += candidates["retrieved_count"]

        # Analyze selected articles
        result = analyze_news_articles(
            candidates["articles"],
            target_disaster=report.disaster_type,
            reported_location=report.location
        )

        for article in result["articles"]:

            url = normalize_url(article.get("url"))

            if url:
                seen_urls.add(url)

            if article["analysis_status"] == "completed":
                analyzed.append(article)

            else:
                failures.append(article)

        # Preserve search diagnostics
        stage.update({

            "status": result["analysis_status"],

            "provider_total_results": news["total_results"],

            "retrieved_count": candidates["retrieved_count"],

            "duplicates_skipped": candidates["duplicates_skipped"],

            "unusable_count": candidates["unusable_count"],

            "not_selected_count": candidates["not_selected_count"],

            "articles_attempted": result["attempted_count"],

            "articles_analyzed": result["analyzed_count"],

            "articles_failed": result["failed_count"],
            "qwen_health_status": result.get("health_status"),

            "articles_skipped": result.get("skipped_count", 0),

            "analysis_error": result.get("batch_error"),
        })

        # Reassess combined evidence from all completed stages
        matching_result = match_report_with_articles(
            report,
            analyzed,
            report_geocode=report_geocode,
            article_geocode_cache=article_geocode_cache
        )
        stage["article_geocoding_failed_count"] = sum(
            1
            for item in matching_result.get("article_matches", [])
            if item.get("article_geocoding_status") == "failed"
        )

        stage["cumulative_support_count"] = (
            matching_result.get("candidate_support_count", 0)
        )

        # Stop when the external AI service is failing
        if result["analysis_status"] in {"failed", "partial"}:
            error = (
                    result.get("batch_error")
                    or "One or more Qwen article analyses failed."
            )

            stop_reason = "article_analysis_failure"

            break
        if stage["article_geocoding_failed_count"] > 0:

            error = "Article geocoding was unavailable."

            stop_reason = "article_geocoding_failure"

            break
        completed_stages += 1

        # Stop when sufficient candidate support is available
        if sufficient_support(matching_result):

            stop_reason = "sufficient_candidate_support"

            break

    # Determine overall news analysis status
    if error:

        analysis_status = (
            "partial"
            if analyzed or completed_stages
            else "failed"
        )

    elif geocoding_status != "completed":

        analysis_status = "partial"

        error = (
            "Administrative location unavailable; "
            "broader searches could not be completed."
        )

    elif retrieved_count == 0:

        analysis_status = "no_articles"

    else:

        analysis_status = "completed"

    # Return complete news evidence
    return {

        "status": (
            "failed"
            if analysis_status == "failed"
            else "completed"
        ),

        "analysis_status": analysis_status,

        "query": plan[0]["query"],

        "total_articles_retrieved": retrieved_count,

        "articles_attempted": len(analyzed) + len(failures),

        "articles_analyzed": len(analyzed),

        "articles_failed": len(failures),

        "matching_result": matching_result,

        "error": error,

        "geocoding_status": geocoding_status,

        "administrative_area": area,

        "search_plan": plan,

        "search_stages": search_stages,

        "search_stop_reason": stop_reason,

        "published_from": (
            published_from.isoformat()
            if published_from else None
        ),

        "published_to": (
            published_to.isoformat()
            if published_to else None
        ),

        "analysis_failures": [
            {
                "title": article.get("title"),
                "url": article.get("url"),
                "error": article.get("analysis_error")
            }

            for article in failures
        ]
    }