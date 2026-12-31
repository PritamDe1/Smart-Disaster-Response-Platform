def aggregate_evidence(evidence_result: dict) -> dict:
    """
    Combine news, weather and community evidence
    into one overall corroboration assessment.
    """

    news = evidence_result.get("news_evidence") or {}
    weather = evidence_result.get("weather_evidence") or {}
    community = evidence_result.get("community_evidence") or {}

    confidence = evidence_result.get(
        "confidence_assessment"
    ) or {}

    matching_result = news.get("matching_result") or {}

    article_matches = matching_result.get(
        "article_matches", []
    )

    # --------------------------------------------------
    # 1. Supporting news evidence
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
    publisher_count = len(unique_publishers)

    # --------------------------------------------------
    # 2. Weather evidence
    # --------------------------------------------------

    weather_match = weather.get("matching_result") or {}

    weather_assessment = weather_match.get(
        "overall_assessment"
    )

    weather_support = (
        weather_assessment == "supporting_weather_evidence"
    )

    # --------------------------------------------------
    # 3. Community evidence
    # --------------------------------------------------

    community_count = confidence.get(
        "community_report_count", 0
    )

    category_scores = confidence.get(
        "category_scores", {}
    )

    community_points = category_scores.get(
        "community", 0.0
    )

    community_support = (
        community.get("status") == "completed"
        and community_count > 0
        and community_points > 0
    )

    # --------------------------------------------------
    # 4. Potential contradictions
    # --------------------------------------------------

    potential_contradictions = [
        article for article in article_matches
        if (
            article.get("has_potential_contradiction", False)
            and article.get("duplicate_status")
            != "confirmed_duplicate"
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
    # 5. Determine final assessment
    # --------------------------------------------------

    if contradiction_count > 0:

        final_assessment = "requires_contradiction_review"

        explanation = (
            "Potential contradictory evidence requires "
            "further verification."
        )

    elif publisher_count >= 2:

        final_assessment = "strongly_supported"

        explanation = (
            "Multiple distinct news publishers provide "
            "supporting evidence, although their reporting "
            "independence has not been established."
        )

    elif supporting_article_count > 0 or community_support:

        final_assessment = "partially_supported"

        explanation = (
            "Some corroborating evidence supports the report, "
            "but the incident has not been independently confirmed."
        )

    else:

        final_assessment = "insufficient_evidence"

        explanation = (
            "Available evidence does not currently provide "
            "sufficient corroboration of the reported incident."
        )

    # --------------------------------------------------
    # 6. Explain community and weather contributions
    # --------------------------------------------------

    if community_support:

        explanation += (
            f" {community_count} additional registered "
            f"account(s) provided potential supporting reports, "
            f"contributing {community_points:.2f} confidence points."
        )

    elif community.get("status") == "skipped":

        explanation += (
            " Community corroboration was unavailable "
            "for this report."
        )

    elif community.get("status") == "completed":

        explanation += (
            " No qualifying community matches were found."
        )

    if weather_support:

        explanation += (
            " Weather observations provide supplementary context."
        )

    if news.get("analysis_status") == "no_articles":

        explanation += (
            " No matching news articles were retrieved."
        )

    elif news.get("status") == "failed":

        explanation += (
            " News evidence collection or analysis failed."
        )

    # --------------------------------------------------
    # 7. Return combined assessment
    # --------------------------------------------------

    return {

        "report_id": evidence_result.get("report_id"),

        "final_assessment": final_assessment,

        "explanation": explanation,

        "news_summary": {
            "status": news.get("status"),

            "analysis_status": news.get("analysis_status"),

            "articles_analyzed": news.get("articles_analyzed", 0),

            "supporting_articles": supporting_article_count,

            "independent_publishers": publisher_count,

            "publishers": sorted(unique_publishers)
        },

        "weather_summary": {
            "status": weather.get("status"),

            "assessment": weather_assessment,

            "provides_support": weather_support
        },

        "community_summary": {
            "status": community.get("status", "not_assessed"),

            "matched_accounts": community_count,

            "confidence_points": community_points,

            "provides_support": community_support,

            "reason": community.get("reason"),

            "independence_verified": False
        },

        "contradiction_summary": {
            "potential_contradictions_found": (
                contradiction_count > 0
            ),

            "potential_contradiction_count": contradiction_count,

            "details": contradiction_details
        },

        "important_note": (
            "This assessment represents the strength of available "
            "corroborating evidence. Distinct registered accounts "
            "do not guarantee independent witnesses. Weather "
            "observations, publisher counts and community reports "
            "do not establish the absolute truth or falsity of "
            "an incident."
        )
    }