def detect_contradiction(report, article):
    analysis = (
        article.get("ai_analysis")
        or article.get("analysis")
        or {}
    )

    if not analysis:
        return {
            "is_contradiction": False,
            "status": "insufficient_information",
            "reason": "Article has no usable AI analysis."
        }

    evidence_type = str(
        analysis.get("evidence_type", "")
    ).lower()

    article_disaster = analysis.get("article_disaster")
    article_location = analysis.get("article_location")

    # Ordinary reports and warnings are not contradictions.
    if evidence_type not in {
        "official_denial",
        "cancelled_event",
        "withdrawn_alert",
        "confirmed_different_location"
    }:
        return {
            "is_contradiction": False,
            "status": "not_a_contradiction",
            "reason": "Article does not contain an explicit contradictory claim."
        }

    if not article_disaster or not article_location:
        return {
            "is_contradiction": False,
            "status": "requires_review",
            "reason": "Contradictory claim lacks sufficient disaster or location information."
        }

    return {
        "is_contradiction": True,
        "status": "potential_contradiction",
        "evidence_type": evidence_type,
        "article_disaster": article_disaster,
        "article_location": article_location,
        "reason": "Article contains an explicitly contradictory claim that requires verification."
    }