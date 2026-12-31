
from services.news_analysis_services import analyze_news_search
from services.weather_services import get_current_weather

from services.news_query_builder import build_news_query

from matching.batch_matcher import match_report_with_articles
from matching.weather_matching import match_weather_with_report
from matching.evidence_aggregator import aggregate_evidence

from matching.evidence_normalizer import normalize_evidence
from matching.confidence_score import calculate_confidence_score


def assess_report_evidence(
    report,
    news_page_size: int = 5,
    community_evidence=None
):

    if community_evidence is None:
        community_evidence = {
            "status": "not_assessed",
            "matches": []
        }

    # --------------------------------------------------
    # 1. Build the news search query
    # --------------------------------------------------

    news_query = build_news_query(
        disaster_type=report.disaster_type,
        location=report.location
    )

    # --------------------------------------------------
    # 2. Initialize evidence results
    # --------------------------------------------------

    news_evidence = {
        "status": "not_assessed",
        "query": news_query,
        "matching_result": None,
        "error": None
    }

    weather_evidence = {
        "status": "not_assessed",
        "weather_data": None,
        "matching_result": None,
        "error": None
    }

    # --------------------------------------------------
    # 3. Collect and assess news evidence
    # --------------------------------------------------

    try:

        analyzed_news = analyze_news_search(
            query=news_query,
            page_size=news_page_size
        )

        articles = analyzed_news.get("articles", [])

        matching_result = match_report_with_articles(
            report=report,
            articles=articles
        )


        analysis_status = analyzed_news.get(
            "analysis_status",
            "unknown"
        )

        news_evidence = {
            "status": (
                "failed"
                if analysis_status == "failed"
                else "completed"
            ),

            "analysis_status": analysis_status,
            "query": news_query,

            "total_articles_retrieved": analyzed_news.get(
                "total_results", 0
            ),

            "articles_attempted": analyzed_news.get(
                "attempted_count", 0
            ),

            "articles_analyzed": analyzed_news.get(
                "analyzed_count", 0
            ),

            "articles_failed": analyzed_news.get(
                "failed_count", 0
            ),

            "matching_result": matching_result,

            "error": (
                "All article analysis attempts failed."
                if analysis_status == "failed"
                else None
            )
        }


    except Exception as error:

        news_evidence = {
            "status": "failed",
            "query": news_query,
            "matching_result": None,
            "error": str(error)
        }

    # --------------------------------------------------
    # 4. Collect and assess weather evidence
    # --------------------------------------------------

    if report.latitude is None or report.longitude is None:

        weather_evidence = {
            "status": "skipped",
            "reason": "Citizen report does not contain coordinates.",
            "weather_data": None,
            "matching_result": None,
            "error": None
        }

    else:

        try:

            weather_data = get_current_weather(
                latitude=report.latitude,
                longitude=report.longitude
            )

            weather_result = match_weather_with_report(
                report=report,
                weather=weather_data
            )

            weather_evidence = {
                "status": "completed",
                "weather_data": weather_data,
                "matching_result": weather_result,
                "error": None
            }

        except Exception as error:

            weather_evidence = {
                "status": "failed",
                "weather_data": None,
                "matching_result": None,
                "error": str(error)
            }

    # --------------------------------------------------
    # 5. Prepare the complete evidence result
    # --------------------------------------------------

    evidence_result = {
        "report_id": report.report_id,
        "news_evidence": news_evidence,
        "weather_evidence": weather_evidence,
        "community_evidence": community_evidence
    }

    # --------------------------------------------------
    # 6. Run the existing evidence aggregator
    # --------------------------------------------------

    # overall_assessment = aggregate_evidence(evidence_result)
    #
    # evidence_result["overall_assessment"] = overall_assessment

    # --------------------------------------------------
    # 7. Normalize evidence for confidence scoring
    # --------------------------------------------------

    normalized = normalize_evidence(
        news_matching_result=news_evidence.get("matching_result"),
        weather_matching_result=weather_evidence.get("matching_result"),
        community_reports=community_evidence.get("matches", [])
    )

    # --------------------------------------------------
    # 8. Calculate the confidence score
    # --------------------------------------------------

    confidence_assessment = calculate_confidence_score(
        evidence_items=normalized["evidence_items"],
        citizen_reports=normalized["community_reports"],
        primary_report_id=report.report_id
    )

    # --------------------------------------------------
    # 9. Attach normalized evidence and confidence score
    # --------------------------------------------------

    evidence_result["normalized_evidence"] = normalized

    evidence_result["confidence_assessment"] = confidence_assessment

    evidence_result["overall_assessment"] = aggregate_evidence(
        evidence_result
    )

    return evidence_result
