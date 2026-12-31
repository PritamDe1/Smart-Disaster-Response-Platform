
def aggregate_evidence(evidence_result: dict) -> dict:
    """
    Combine news and weather evidence into one
    overall corroboration assessment.
    """

    news = evidence_result.get("news_evidence") or {}
    weather = evidence_result.get("weather_evidence") or {}

    matching_result = news.get("matching_result") or {}
    article_matches = matching_result.get("article_matches", [])

    # --------------------------------------------------
    # 1. Identify supporting news articles
    # --------------------------------------------------

    supporting_articles = [
        article for article in article_matches
        if (
            article.get("assessment") == "candidate_support"
            and article.get("duplicate_status") == "unique"
        )
    ]

    unique_publishers = {
        article.get("evidence_source")
        for article in supporting_articles
        if article.get("evidence_source")
    }

    supporting_article_count = len(supporting_articles)
    independent_publisher_count = len(unique_publishers)

    # --------------------------------------------------
    # 2. Evaluate weather evidence
    # --------------------------------------------------

    weather_match = weather.get("matching_result") or {}

    weather_assessment = weather_match.get("overall_assessment")

    weather_support = (
        weather_assessment == "supporting_weather_evidence"
    )

    # Weather evidence is supporting context only.
    # It cannot independently confirm or contradict
    # a citizen-reported disaster.

    # --------------------------------------------------
    # 3. Identify potential contradictions
    # --------------------------------------------------

    potential_contradictions = [
        article
        for article in article_matches
        if (
            article.get("has_potential_contradiction", False)
            and article.get("duplicate_status") != "confirmed_duplicate"
        )
    ]

    contradiction_count = len(potential_contradictions)

    contradiction_details = [
        {
            "evidence_source": article.get("evidence_source"),
            "status": (
                article.get("contradiction_assessment") or {}
            ).get("status"),
            "evidence_type": (
                article.get("contradiction_assessment") or {}
            ).get("evidence_type"),
            "reason": (
                article.get("contradiction_assessment") or {}
            ).get("reason")
        }
        for article in potential_contradictions
    ]

    # --------------------------------------------------
    # 4. Determine final assessment
    # --------------------------------------------------

    if contradiction_count > 0:

        final_assessment = "requires_contradiction_review"

        explanation = (
            "Potential contradictory evidence has been identified. "
            "The claims require further verification before "
            "drawing a conclusion about the citizen report."
        )

    elif independent_publisher_count >= 2:

        final_assessment = "strongly_supported"

        explanation = (
            "Multiple distinct publishers provide supporting "
            "evidence for the reported incident. Their reporting "
            "independence has not been independently established."
        )

    elif supporting_article_count >= 1:

        final_assessment = "partially_supported"

        explanation = (
            "Relevant news evidence supports the report, "
            "but sufficient corroboration has not been established."
        )

    else:

        final_assessment = "insufficient_evidence"

        explanation = (
            "Available evidence does not currently provide "
            "sufficient news corroboration for the report."
        )

    # --------------------------------------------------
    # 5. Return combined assessment
    # --------------------------------------------------

    return {
        "report_id": evidence_result.get("report_id"),

        "final_assessment": final_assessment,

        "explanation": explanation,

        "news_summary": {
            "status": news.get("status"),
            "articles_analyzed": news.get("articles_analyzed", 0),
            "supporting_articles": supporting_article_count,
            "independent_publishers": independent_publisher_count,
            "publishers": sorted(unique_publishers),
        },

        "weather_summary": {
            "status": weather.get("status"),
            "assessment": weather_assessment,
            "provides_support": weather_support,
        },

        "contradiction_summary": {
            "potential_contradictions_found": contradiction_count > 0,
            "potential_contradiction_count": contradiction_count,
            "details": contradiction_details,
        },

        "important_note": (
            "This assessment represents the strength of available "
            "corroborating evidence. Potential contradictions require "
            "further verification. Weather observations and publisher "
            "counts alone do not establish the absolute truth or "
            "falsity of a citizen report."
        ),
    }
