
import re
from datetime import date, datetime
from typing import Any, Optional
from app.matching.contradiction_detector import detect_contradiction
from app.matching.geography import calculate_distance
from app.matching.similarity import (
    compare_disaster_types,
    calculate_text_similarity,
    calculate_semantic_similarity,
)


# ==================================================
# 1. HELPER FUNCTIONS
# ==================================================

def get_value(data: Any, field: str, default: Any = None) -> Any:
    """Read a value from either a dictionary or a Pydantic model."""

    if isinstance(data, dict):
        return data.get(field, default)

    return getattr(data, field, default)


def normalize_location(location: Any) -> str:
    """Normalize a location string safely."""

    if not isinstance(location, str) or not location.strip():
        return ""

    location = location.casefold().strip()
    location = re.sub(r"[^\w\s]", " ", location)

    return " ".join(location.split())


# ==================================================
# 2. LOCATION COMPARISON
# ==================================================
# ==================================================
# ADMINISTRATIVE LOCATION COMPARISON
# ==================================================

def compare_geocoded_locations(report_geo, evidence_geo):

    if not isinstance(report_geo, dict) or not isinstance(evidence_geo, dict):

        return {
            "status": "unknown",
            "match_level": None
        }

    report_area = report_geo.get("administrative_area") or {}
    evidence_area = evidence_geo.get("administrative_area") or {}

    if not report_area or not evidence_area:

        return {
            "status": "unknown",
            "match_level": None
        }

    def clean(value):

        return normalize_location(value)

    report_country = clean(report_area.get("country_code") or report_area.get("country"))
    evidence_country = clean(evidence_area.get("country_code") or evidence_area.get("country"))

    report_state = clean(report_area.get("state"))
    evidence_state = clean(evidence_area.get("state"))

    report_district = clean(report_area.get("district"))
    evidence_district = clean(evidence_area.get("district"))

    report_locality = clean(report_area.get("locality"))
    evidence_locality = clean(evidence_area.get("locality"))

    # Known country mismatch
    if report_country and evidence_country and report_country != evidence_country:

        status = "different"
        level = None

    # Known state mismatch
    elif report_state and evidence_state and report_state != evidence_state:

        status = "different"
        level = None

    # Same locality
    elif report_locality and evidence_locality and report_locality == evidence_locality:

        status = "exact_match"
        level = "locality"

    # Same district and state
    elif (
        report_district
        and evidence_district
        and report_district == evidence_district
        and report_state
        and evidence_state
        and report_state == evidence_state
    ):

        status = "partial_match"
        level = "district"

    # Same state
    elif report_state and evidence_state and report_state == evidence_state:

        status = "partial_match"
        level = "state"

    else:

        status = "unknown"
        level = None

    return {

        "status": status,

        "match_level": level,

        "report_administrative_area": report_area,

        "evidence_administrative_area": evidence_area

    }

def compare_locations(
    report_location: Any,
    evidence_location: Any,
) -> dict:

    location1 = normalize_location(report_location)
    location2 = normalize_location(evidence_location)

    if not location1 or not location2:
        return {
            "status": "unknown",
            "report_location": report_location,
            "evidence_location": evidence_location,
        }

    if location1 == location2:
        status = "exact_match"

    else:
        words1 = location1.split()
        words2 = location2.split()

        # Check whether one complete location phrase
        # is contained within the other.

        def contains_phrase(longer, shorter):
            if len(shorter) > len(longer):
                return False

            for i in range(len(longer) - len(shorter) + 1):
                if longer[i:i + len(shorter)] == shorter:
                    return True

            return False

        if (
            contains_phrase(words1, words2)
            or contains_phrase(words2, words1)
        ):
            status = "partial_match"

        else:
            # Check whether at least one location component
            # is shared between the two descriptions.

            shared_words = set(words1) & set(words2)

            if shared_words:
                status = "partial_match"
            else:
                status = "different"

    return {
        "status": status,
        "report_location": report_location,
        "evidence_location": evidence_location,
    }


# ==================================================
# 3. DATE PARSING AND COMPARISON
# ==================================================

def parse_event_date(value: Any) -> Optional[date]:
    """Convert a date, datetime, or ISO date string into a date."""

    if value is None:
        return None

    if isinstance(value, datetime):
        return value.date()

    if isinstance(value, date):
        return value

    if isinstance(value, str):

        value = value.strip()

        if not value:
            return None

        # Handle ISO-8601 timestamps, including trailing Z.
        try:
            parsed_datetime = datetime.fromisoformat(
                value.replace("Z", "+00:00")
            )

            return parsed_datetime.date()

        except ValueError:

            # Also accept date-only strings.
            try:
                return date.fromisoformat(value)

            except ValueError:
                return None

    return None


# --------------------------------------------------
# 3A. EVENT DATE COMPARISON
# --------------------------------------------------

def compare_event_dates(
    report_time: Any,
    evidence_date: Any,
    max_difference_days: int = 3,
) -> dict:
    """
    Compare the citizen-reported incident date
    with the event date described by the article.

    This compares event dates, not publication dates.
    """

    report_date = parse_event_date(report_time)
    article_date = parse_event_date(evidence_date)

    if report_date is None or article_date is None:

        return {
            "status": "unknown",
            "difference_days": None,
        }

    difference = abs(
        (report_date - article_date).days
    )

    if difference == 0:
        status = "same_day"

    elif difference <= max_difference_days:
        status = "within_window"

    else:
        status = "outside_window"

    return {
        "status": status,
        "difference_days": difference,
    }


# --------------------------------------------------
# 3B. PUBLICATION DATE COMPARISON
# --------------------------------------------------

def compare_publication_dates(
    report_time: Any,
    published_at: Any,
) -> dict:
    """
    Compare the article publication date
    with the citizen report date.

    Publication date is contextual metadata.
    It must not be treated as the actual event date.
    """

    report_date = parse_event_date(report_time)
    publication_date = parse_event_date(published_at)

    if report_date is None or publication_date is None:

        return {
            "status": "unknown",
            "difference_days": None,
        }

    difference = (
        publication_date - report_date
    ).days

    if difference == 0:
        status = "same_day"

    elif difference < 0:
        status = "published_before_report"

    else:
        status = "published_after_report"

    return {
        "status": status,
        "difference_days": difference,
    }


# ==================================================
# 4. GEOGRAPHICAL DISTANCE
# ==================================================

def calculate_evidence_distance(
    report: Any,
    article: Any
) -> Optional[float]:
    """
    Calculate distance only when both the report
    and article have valid latitude/longitude coordinates.
    """

    report_lat = get_value(report, "latitude")
    report_lon = get_value(report, "longitude")

    article_lat = get_value(article, "latitude")
    article_lon = get_value(article, "longitude")

    coordinates = (
        report_lat,
        report_lon,
        article_lat,
        article_lon
    )

    if any(value is None for value in coordinates):
        return None

    try:

        distance = calculate_distance(
            float(report_lat),
            float(report_lon),
            float(article_lat),
            float(article_lon),
        )

    except (TypeError, ValueError):

        # Missing, non-numeric or out-of-range
        # coordinates cannot be used.

        return None

    return round(distance, 2)


# ==================================================
# 5. MAIN MATCHING FUNCTION
# ==================================================

def match_report_with_article(
    report: Any,
    article: Any,
    max_date_difference_days: int = 3,
    report_geocode: Optional[dict] = None,
    article_geocode: Optional[dict] = None,
) -> dict:

    # --------------------------------------------------
    # Extract citizen report information
    # --------------------------------------------------

    report_disaster = get_value(
        report,
        "disaster_type"
    )

    report_location = get_value(
        report,
        "location"
    )

    report_description = (
            get_value(report, "incident_details", "")
            or get_value(report, "description", "")
            or ""
    )

    report_time = get_value(
        report,
        "incident_time"
    )

    # --------------------------------------------------
    # Extract Qwen analysis
    # --------------------------------------------------

    analysis = (
        get_value(article, "ai_analysis")
        or get_value(article, "analysis")
        or article
    )

    evidence_disaster = get_value(
        analysis,
        "article_disaster"
    )

    evidence_location = get_value(
        analysis,
        "article_location"
    )

    evidence_description = get_value(
        analysis,
        "event_description",
        ""
    ) or ""

    evidence_date = get_value(
        analysis,
        "event_date"
    )

    evidence_type_value = get_value(
        analysis,
        "evidence_type",
        "unknown"
    )

    evidence_type = (
        evidence_type_value.casefold().strip()
        if isinstance(evidence_type_value, str)
        else "unknown"
    )
    # --------------------------------------------------
    # Detect potentially contradictory evidence
    # --------------------------------------------------

    contradiction_assessment = detect_contradiction(
        report=report,
        article=article
    )
    # --------------------------------------------------
    # Compare disaster categories
    # --------------------------------------------------

    disaster_match = compare_disaster_types(
        report_disaster,
        evidence_disaster,
    )

    # --------------------------------------------------
    # Compare geographical locations
    # --------------------------------------------------

    if report_geocode and article_geocode:

        location_match = compare_geocoded_locations(
            report_geocode,
            article_geocode
        )

    else:

        location_match = compare_locations(
            report_location,
            evidence_location
        )

    distance_km = calculate_evidence_distance(
        report,
        article
    )

    location_match["distance_km"] = distance_km

    # --------------------------------------------------
    # Compare event dates and publication dates
    # --------------------------------------------------

    time_match = compare_event_dates(
        report_time,
        evidence_date,
        max_date_difference_days,
    )

    publication_date_context = compare_publication_dates(
        report_time,
        get_value(article, "published_at"),
    )

    # --------------------------------------------------
    # Compare event descriptions
    # --------------------------------------------------

    description_similarity = calculate_text_similarity(
        report_description,
        evidence_description,
    )

    semantic_similarity = calculate_semantic_similarity(
        report_description,
        evidence_description
    )

    # --------------------------------------------------
    # Evaluate evidence type and matching results
    # --------------------------------------------------

    reasons = []

    disaster_status = disaster_match["status"]
    location_status = location_match["status"]
    time_status = time_match["status"]

    # --------------------------------------------------
    # Initial evidence assessment
    # --------------------------------------------------

    if evidence_type == "correction":

        assessment = "requires_review"

        reasons.append(
            "The article is a correction. Its relationship "
            "to the original claim must be examined."
        )

    elif evidence_type == "unknown":

        assessment = "unclassified"

        reasons.append(
            "The article's evidence type is unknown."
        )

    elif evidence_type not in {
        "actual_event",
        "warning",
        "forecast",
        "background",
    }:

        assessment = "unclassified"

        reasons.append(
            "The article contains an unsupported evidence type."
        )

    elif disaster_status == "different":

        assessment = "not_relevant"

        reasons.append(
            "The article discusses a different disaster category."
        )

    elif location_status == "different":

        assessment = "not_relevant"

        reasons.append(
            "The article discusses a different geographical location."
        )

    elif time_status == "outside_window":

        assessment = "not_relevant"

        reasons.append(
            "The reported event dates fall outside "
            "the configured time window."
        )

    elif evidence_type in {"warning", "forecast"}:

        assessment = "context_only"

        reasons.append(
            "The article provides a warning or forecast, "
            "not confirmation of an occurred disaster."
        )

    elif evidence_type == "background":

        assessment = "background_only"

        reasons.append(
            "The article provides background or preparedness information."
        )

    elif disaster_status == "related":

        assessment = "context_only"

        reasons.append(
            "The article describes a related hazard, "
            "not the exact reported disaster."
        )

    elif location_status in {
            "unknown",
            "possible_overlap",
            "partial_match",
    }:

        assessment = "needs_location_review"

        reasons.append(
            "The geographical relationship is not sufficiently established."
        )

    elif evidence_type == "actual_event":

        if disaster_status == "exact_match" and location_status in {
            "exact_match",
            "partial_match",
        }:

            assessment = "candidate_support"

            reasons.append(
                "The article reports the same disaster category "
                "in a matching geographical location."
            )

            if time_status == "unknown":

                reasons.append(
                    "The article's explicit event date is unavailable."
                )

            elif time_status == "within_window":

                reasons.append(
                    "The event dates fall within the configured time window."
                )

            elif time_status == "same_day":

                reasons.append(
                    "The article's event date matches "
                    "the citizen-reported date."
                )

        else:

            assessment = "needs_review"

            reasons.append(
                "Insufficient information to establish a direct match."
            )

    else:

        assessment = "unclassified"

        reasons.append(
            "The evidence could not be classified."
        )

    # --------------------------------------------------
    # Return matching results
    # --------------------------------------------------

    return {

        "report_id": get_value(
            report,
            "report_id"
        ),

        "evidence_source": get_value(
            article,
            "source"
        ),

        "title": get_value(
            article,
            "title"
        ),
        "semantic_similarity": semantic_similarity,
        
        "disaster_match": disaster_match,

        "location_match": location_match,

        "time_match": time_match,

        "publication_date_context": publication_date_context,

        "description_similarity": description_similarity,

        "evidence_type": evidence_type,

        "assessment": assessment,

        "reasons": reasons,
        "contradiction_assessment": contradiction_assessment,

        "has_potential_contradiction": contradiction_assessment.get(
            "is_contradiction", False
        ),
    }
