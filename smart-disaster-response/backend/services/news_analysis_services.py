import httpx

from matching.deduplication import normalize_url

from matching.similarity import (
    clean_term,
    calculate_text_similarity
)

from services.news_query_builder import get_disaster_search_terms
from services.news_services import search_news
from services.qwen_services import (
    analyze_news_article,
    check_qwen_health,
    QwenServiceUnavailable,
    QwenArticleError
)


# =====================================================
# 1. BASIC ARTICLE TEXT HANDLING
# =====================================================

def article_text(value):

    if not isinstance(value, str):
        return ""

    text = value.strip()

    if text.casefold() == "[removed]":
        return ""

    return text


def contains_phrase(text, phrase):

    phrase = clean_term(phrase)

    return bool(phrase) and f" {phrase} " in f" {text} "


# =====================================================
# 2. ARTICLE RANKING AND PRELIMINARY DEDUPLICATION
# =====================================================

def select_news_candidates(
    report,
    articles,
    limit=5,
    search_location=None,
    seen_urls=None
):

    if not 1 <= limit <= 100:
        raise ValueError(
            "Candidate limit must be between 1 and 100."
        )

    already_seen = set(seen_urls or ())

    disaster_terms = get_disaster_search_terms(
        report.disaster_type
    )

    primary_location = report.location.split(",")[0].strip()

    incident_details = article_text(
        getattr(report, "incident_details", "")
    )

    ranked = []
    unusable_count = 0

    for article in articles:

        if not isinstance(article, dict):
            unusable_count += 1
            continue

        title = article_text(article.get("title"))
        description = article_text(article.get("description"))
        content = article_text(article.get("content"))

        combined = " ".join([
            title,
            description,
            content
        ])

        if not clean_term(combined):
            unusable_count += 1
            continue

        searchable = clean_term(combined)

        priority = 0.0

        # Prioritize the original incident location
        if contains_phrase(searchable, primary_location):
            priority += 4.0

        # Consider broader geographical search locations
        if (
            search_location
            and clean_term(search_location)
            != clean_term(primary_location)
            and contains_phrase(searchable, search_location)
        ):
            priority += 2.0

        # Identify relevant disaster terminology
        if any(
            contains_phrase(searchable, term)
            for term in disaster_terms
        ):
            priority += 3.0

        # Compare article text with citizen description
        priority += 2.0 * calculate_text_similarity(
            incident_details,
            combined
        )

        ranked.append({
            **article,
            "retrieval_priority": round(priority, 4)
        })

    # Preserve provider order when scores are equal
    ranked.sort(
        key=lambda article: article["retrieval_priority"],
        reverse=True
    )

    unique = []
    duplicates_skipped = 0

    for article in ranked:

        url = normalize_url(article.get("url"))

        if url and url in already_seen:

            duplicates_skipped += 1
            continue

        if url:
            already_seen.add(url)

        unique.append(article)

    selected = unique[:limit]

    return {
        "retrieved_count": len(articles),
        "unusable_count": unusable_count,
        "duplicates_skipped": duplicates_skipped,
        "unique_candidate_count": len(unique),
        "selected_count": len(selected),
        "not_selected_count": len(unique) - len(selected),
        "articles": selected
    }


# =====================================================
# 3. ANALYZE SELECTED ARTICLES USING QWEN
# =====================================================

def analyze_news_articles(
    articles,
    *,
    target_disaster=None,
    reported_location=None
):

    analyzed_articles = []

    successful_count = 0
    failed_count = 0

    health_status = "not_checked"
    batch_error = None

    # Check availability only when articles exist
    if articles:

        try:

            check_qwen_health()

            health_status = "completed"

        except QwenServiceUnavailable as error:

            health_status = "failed"
            batch_error = str(error)

    # Proceed only when the health check succeeds
    if batch_error is None:

        for article in articles:

            title = article_text(article.get("title"))

            description = article_text(
                article.get("description")
            )

            content = article_text(
                article.get("content")
            )

            if (
                content
                and content.casefold()
                not in description.casefold()
            ):

                description = (
                    f"{description}\n\n"
                    f"Additional article excerpt: {content}"
                ).strip()

            try:

                analysis = analyze_news_article(
                    title=title,
                    description=description,
                    published_at=(
                            article.get("published_at")
                            or article.get("publishedAt")
                    ),
                    target_disaster=target_disaster,
                    reported_location=reported_location
                )

                # Exclude generated descriptions that cannot be
                # verified against the available source excerpt.
                summary = article_text(
                    analysis.get("event_description")
                )

                source_text = clean_term(
                    f"{title} {description}"
                )

                if not contains_phrase(source_text, summary):
                    analysis["event_description"] = ""

                analyzed_articles.append({
                    **article,
                    "analysis_status": "completed",
                    "ai_analysis": analysis
                })

                successful_count += 1

            except Exception as error:

                if isinstance(
                    error,
                    (QwenServiceUnavailable, QwenArticleError)
                ):

                    error_message = str(error)

                else:

                    error_message = (
                        f"Article analysis failed: "
                        f"{type(error).__name__}"
                    )

                analyzed_articles.append({
                    **article,
                    "analysis_status": "failed",
                    "ai_analysis": None,
                    "analysis_error": error_message
                })

                failed_count += 1

                # Continue only for individual article errors
                if not isinstance(error, QwenArticleError):

                    batch_error = error_message

                    break

    skipped_count = (
        len(articles) - len(analyzed_articles)
    )

    if not articles:

        analysis_status = "no_articles"

    elif successful_count == 0:

        analysis_status = "failed"

    elif failed_count > 0 or skipped_count > 0:

        analysis_status = "partial"

    else:

        analysis_status = "completed"

    return {

        "attempted_count": len(analyzed_articles),

        "analyzed_count": successful_count,

        "failed_count": failed_count,

        "skipped_count": skipped_count,

        "health_status": health_status,

        "batch_error": batch_error,

        "analysis_status": analysis_status,

        "articles": analyzed_articles
    }

# =====================================================
# 4. BACKWARD-COMPATIBLE NEWS ANALYSIS
# =====================================================

def analyze_news_search(
    query,
    page_size=5,
    *,
    published_from=None,
    published_to=None
):

    news_data = search_news(
        query,
        page_size,
        published_from=published_from,
        published_to=published_to
    )

    articles = news_data.get("articles", [])

    result = analyze_news_articles(articles)

    return {
        "query": query,
        "total_results": news_data.get("total_results", 0),
        "retrieved_count": len(articles),
        **result
    }