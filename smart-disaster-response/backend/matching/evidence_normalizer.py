
from typing import Any, Optional


# --------------------------------------------------
# Helper functions
# --------------------------------------------------

def get_value(data: Any, key: str, default=None):
    """Read a value from either a dictionary or an object."""

    if isinstance(data, dict):
        return data.get(key, default)

    return getattr(data, key, default)


def get_first_value(*values):
    """Return the first value that is not None or empty."""

    for value in values:
        if value is not None and value != "":
            return value

    return None


def get_nested(data: Any, *keys, default=None):
    """Safely retrieve a nested dictionary value."""

    current = data

    for key in keys:
        current = get_value(current, key)

        if current is None:
            return default

    return current


def normalize_assessment(assessment: Optional[str]) -> str:
    """Convert matcher assessments into scorer-compatible values."""

    assessment = (assessment or "").strip().lower()

    mapping = {
        "candidate_support": "candidate_support",
        "relevant": "candidate_support",
        "supporting_weather_evidence": "candidate_support",

        "needs_location_review": "needs_location_review",
        "requires_review": "needs_review",
        "needs_review": "needs_review",

        "context_only": "context_only",
        "background_only": "background_only",
        "not_relevant": "not_relevant",

        "unclassified": "unclassified",
        "insufficient_weather_evidence": "unclassified",
        "insufficient_weather_data": "unclassified",
        "no_supporting_indicator": "unclassified",
    }

    return mapping.get(assessment, "unclassified")


# --------------------------------------------------
# 1. Normalize news evidence
# --------------------------------------------------

def normalize_news_evidence(news_matching_result: Optional[dict]) -> list:

    normalized_items = []

    if not news_matching_result:
        return normalized_items

    article_matches = news_matching_result.get(
        "article_matches", []
    )

    for article_match in article_matches:

        if not isinstance(article_match, dict):
            continue

        # ------------------------------------------
        # Exclude confirmed duplicates
        # ------------------------------------------

        duplicate_status = article_match.get(
            "duplicate_status", "not_duplicate"
        )

        if duplicate_status == "confirmed_duplicate":
            continue

        # ------------------------------------------
        # Extract article and AI analysis information
        # ------------------------------------------

        article = article_match.get("article", {})

        if not isinstance(article, dict):
            article = {}

        ai_analysis = (
            article.get("ai_analysis")
            or article.get("analysis")
            or {}
        )

        if not isinstance(ai_analysis, dict):
            ai_analysis = {}

        # ------------------------------------------
        # Extract evidence assessment
        # ------------------------------------------

        assessment = normalize_assessment(
            article_match.get("assessment")
        )

        evidence_type = get_first_value(
            article_match.get("evidence_type"),
            ai_analysis.get("evidence_type"),
            article.get("evidence_type"),
            "actual_event"
        )

        publisher = get_first_value(
            article_match.get("evidence_source"),
            article.get("source"),
            article.get("publisher"),
            article.get("source_name"),
            "Unknown"
        )

        source_url = get_first_value(
            article_match.get("url"),
            article.get("url"),
            article.get("source_url")
        )

        # ------------------------------------------
        # Extract contradiction information
        # ------------------------------------------

        contradiction = article_match.get(
            "contradiction_assessment", {}
        )

        if not isinstance(contradiction, dict):
            contradiction = {}

        is_contradiction = contradiction.get(
            "is_contradiction", False
        )

        # ------------------------------------------
        # Construct normalized evidence item
        # ------------------------------------------

        evidence_item = {
            "source_type": "news",
            "source_tier": "unknown",

            "evidence_type": evidence_type,

            "assessment": assessment,

            "publisher": publisher,
            "evidence_source": publisher,

            "source_url": source_url,

            "duplicate_status": duplicate_status,

            "article_index": article_match.get(
                "article_index"
            ),

            "is_contradiction": is_contradiction,

            "contradiction_status": contradiction.get(
                "status"
            ),

            "contradiction_type": contradiction.get(
                "evidence_type"
            ),

            "contradiction_reason": contradiction.get(
                "reason"
            ),

            "contradiction_verified": (
              article_match.get("contradiction_verified", False)
             or contradiction.get("contradiction_verified", False)
            ),

            "article_disaster": get_first_value(
                article_match.get("article_disaster"),
                ai_analysis.get("article_disaster")
            ),

            "article_location": get_first_value(
                article_match.get("article_location"),
                ai_analysis.get("article_location")
            ),

            "event_description": get_first_value(
                article_match.get("event_description"),
                ai_analysis.get("event_description")
            ),

            "event_date": get_first_value(
                article_match.get("event_date"),
                ai_analysis.get("event_date")
            ),

            "relevance_factor": (
                1.0

                if (
                        assessment == "candidate_support"

                        and evidence_type == "actual_event"

                        and get_nested(
                    article_match,
                    "disaster_match",
                    "status"
                ) == "exact_match"

                        and get_nested(
                    article_match,
                    "location_match",
                    "status"
                ) == "exact_match"

                        and get_nested(
                    article_match,
                    "location_match",
                    "source_context_verified"
                ) is True

                        and get_nested(
                    article_match,
                    "time_match",
                    "status"
                ) in {"same_day", "within_window"}
                )

                else 0.0
            ),
        }

        normalized_items.append(evidence_item)

    return normalized_items


# --------------------------------------------------
# 2. Normalize weather evidence
# --------------------------------------------------

def normalize_weather_evidence(weather_matching_result: Optional[dict]) -> list:

    normalized_items = []

    if not weather_matching_result:
        return normalized_items

    overall_assessment = weather_matching_result.get(
        "overall_assessment"
    )

    relevance_check = weather_matching_result.get(
        "relevance_check", {}
    )

    condition_check = weather_matching_result.get(
        "condition_check", {}
    )

    if not isinstance(relevance_check, dict):
        relevance_check = {}

    if not isinstance(condition_check, dict):
        condition_check = {}

    relevance_assessment = relevance_check.get(
        "assessment"
    )

    condition_assessment = condition_check.get(
        "assessment"
    )

    # ----------------------------------------------
    # Determine whether weather can contribute
    # ----------------------------------------------


    # ----------------------------------------------
    # Determine whether weather can contribute
    # ----------------------------------------------

    if (
        overall_assessment == "supporting_weather_evidence"
        and relevance_assessment == "relevant"
        and condition_assessment == "weather_indicators_present"
    ):
        assessment = "candidate_support"

    elif overall_assessment == "not_relevant":
        assessment = "not_relevant"

    elif (
        overall_assessment == "requires_review"
        or relevance_assessment == "requires_review"
    ):
        assessment = "unclassified"

    else:
        assessment = "unclassified"

    # ----------------------------------------------
    # Create normalized weather evidence
    # ----------------------------------------------

    weather_item = {
        "source_type": "weather",

        "source_tier": "weather_provider",

        "evidence_type": "supporting_weather_evidence",

        "assessment": assessment,

        "publisher": weather_matching_result.get(
            "weather_source", "Unknown"
        ),

        "evidence_source": weather_matching_result.get(
            "weather_source", "Unknown"
        ),

        "relevance_factor": None,

        "location_status": relevance_check.get(
            "location_status"
        ),

        "distance_km": relevance_check.get(
            "distance_km"
        ),

        "time_status": relevance_check.get(
            "time_status"
        ),

        "time_difference_hours": relevance_check.get(
            "time_difference_hours"
        ),

        "weather_indicators": condition_check.get(
            "weather_indicators", []
        ),

        "missing_data": condition_check.get(
            "missing_data", []
        ),

        "overall_assessment": overall_assessment,
    }

    normalized_items.append(weather_item)

    return normalized_items


# --------------------------------------------------
# 3. Normalize additional citizen reports
# --------------------------------------------------

def normalize_community_reports(
    community_reports: Optional[list] = None
) -> list:

    normalized_reports = []

    if not community_reports:
        return normalized_reports

    for report in community_reports:

        report_id = get_value(report, "report_id")

        reporter_id = get_first_value(
            get_value(report, "reporter_id"),
            get_value(report, "reporter_key")
        )

        # A valid report and account identity are required.
        if not report_id or not reporter_id:
            continue

        assessment = normalize_assessment(
            get_value(report, "assessment")
        )

        # Only supporting matches qualify for scoring.
        if assessment != "candidate_support":
            continue

        duplicate_status = get_value(
            report,
            "duplicate_status",
            "unknown"
        )

        # Exclude duplicate or unclassified duplicate status.
        if duplicate_status not in {"unique", "not_duplicate"}:
            continue

        if get_value(report, "is_duplicate", False):
            continue

        normalized_report = {

            "report_id": str(report_id),

            "reporter_id": str(reporter_id),

            "source_type": "citizen_report",

            "evidence_type": "supporting_citizen_report",

            "assessment": assessment,

            "relevance_factor": get_value(
                report, "relevance_factor", 0.0
            ),

            "independence_factor": get_value(
                report, "independence_factor", 0.0
            ),

            "duplicate_status": duplicate_status,

            "is_duplicate": False,

            "distance_km": get_value(
                report, "distance_km"
            ),

            "time_difference_hours": get_value(
                report, "time_difference_hours"
            ),

            "text_similarity": get_value(
                report, "text_similarity"
            ),

            "semantic_similarity": get_value(
                report, "semantic_similarity"
            ),

            "disaster_match": get_value(
                report, "disaster_match"
            )
        }

        normalized_reports.append(normalized_report)

    return normalized_reports

# --------------------------------------------------
# 4. Normalize all evidence together
# --------------------------------------------------

def normalize_evidence(
    news_matching_result: Optional[dict] = None,
    weather_matching_result: Optional[dict] = None,
    community_reports: Optional[list] = None
) -> dict:
    """
    Converts news, weather and additional citizen reports
    into a common structure for confidence scoring.
    """

    news_items = normalize_news_evidence(
        news_matching_result
    )

    weather_items = normalize_weather_evidence(
        weather_matching_result
    )

    community_items = normalize_community_reports(
        community_reports
    )

    evidence_items = news_items + weather_items

    return {
        "evidence_items": evidence_items,

        "community_reports": community_items,

        "normalization_summary": {
            "news_items": len(news_items),

            "weather_items": len(weather_items),

            "community_reports": len(community_items),

            "total_evidence_items": len(evidence_items),
        }
    }
