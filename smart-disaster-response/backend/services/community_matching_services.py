from datetime import timedelta, timezone
from math import isfinite

from sqlalchemy.orm import Session

from database_models import DisasterReport

from matching.geography import calculate_distance

from matching.similarity import (
    compare_disaster_types,
    calculate_text_similarity,
    calculate_semantic_similarity,
    clean_term
)


# =====================================================
# COMMUNITY MATCHING CONFIGURATION
# =====================================================

MAX_DISTANCE_KM = 5.0
MAX_TIME_DIFFERENCE_HOURS = 6.0
MIN_SEMANTIC_SIMILARITY = 0.85

# Distinct accounts are not necessarily independent people.
ACCOUNT_INDEPENDENCE_FACTOR = 0.5


def to_utc_naive(value):

    if value.tzinfo is not None:
        return value.astimezone(timezone.utc).replace(
            tzinfo=None
        )

    return value


# =====================================================
# FIND MATCHING CITIZEN REPORTS
# =====================================================

def collect_community_reports(
    db: Session,
    primary_report: DisasterReport
):

    # Anonymous primary reports cannot establish
    # independent reporter identity.

    if primary_report.user_id is None:

        return []

    # Coordinates and incident time are required.

    if (
        primary_report.latitude is None
        or primary_report.longitude is None
        or primary_report.incident_time is None
    ):

        return []

    primary_time = to_utc_naive(
        primary_report.incident_time
    )

    time_window = timedelta(
        hours=MAX_TIME_DIFFERENCE_HOURS
    )

    # Retrieve reports from different registered users
    # within the incident time window.

    candidates = db.query(DisasterReport).filter(

        DisasterReport.id != primary_report.id,

        DisasterReport.user_id.is_not(None),

        DisasterReport.user_id != primary_report.user_id,

        DisasterReport.latitude.is_not(None),

        DisasterReport.longitude.is_not(None),

        DisasterReport.incident_time.between(
            primary_time - time_window,
            primary_time + time_window
        )

    ).order_by(DisasterReport.id.asc()).all()

    # Keep only the strongest match per reporter.

    best_matches = {}

    for candidate in candidates:

        # ---------------------------------------------
        # 1. Disaster type
        # ---------------------------------------------

        disaster_match = compare_disaster_types(
            primary_report.disaster_type,
            candidate.disaster_type
        )

        if disaster_match["status"] != "exact_match":
            continue

        # ---------------------------------------------
        # 2. Geographical distance
        # ---------------------------------------------

        try:

            distance = calculate_distance(
                primary_report.latitude,
                primary_report.longitude,
                candidate.latitude,
                candidate.longitude
            )

        except (ValueError, TypeError):

            continue

        if (
            not isfinite(distance)
            or distance > MAX_DISTANCE_KM
        ):

            continue

        # ---------------------------------------------
        # 3. Temporal difference
        # ---------------------------------------------

        candidate_time = to_utc_naive(
            candidate.incident_time
        )

        time_difference = abs(
            (primary_time - candidate_time).total_seconds()
        ) / 3600

        if time_difference > MAX_TIME_DIFFERENCE_HOURS:
            continue

        # ---------------------------------------------
        # 4. Description and duplicate checks
        # ---------------------------------------------

        primary_description = primary_report.description or ""
        candidate_description = candidate.description or ""

        primary_clean = clean_term(primary_description)
        candidate_clean = clean_term(candidate_description)

        if not primary_clean or not candidate_clean:
            continue

        # Identical descriptions may have been copied.

        if primary_clean == candidate_clean:
            continue

        text_similarity = calculate_text_similarity(
            primary_description,
            candidate_description
        )

        semantic_similarity = calculate_semantic_similarity(
            primary_description,
            candidate_description
        )

        if (
            not isfinite(semantic_similarity)
            or semantic_similarity < MIN_SEMANTIC_SIMILARITY
        ):

            continue

        relevance = max(
            0.0,
            min(1.0, semantic_similarity)
        )

        # ---------------------------------------------
        # 5. Prepare the matching result
        # ---------------------------------------------

        match = {

            "report_id": str(candidate.id),

            "reporter_id": str(candidate.user_id),

            "source_type": "citizen_report",

            "evidence_type": "supporting_citizen_report",

            "assessment": "candidate_support",

            "disaster_match": disaster_match,

            "distance_km": round(distance, 3),

            "time_difference_hours": round(
                time_difference, 3
            ),

            "text_similarity": text_similarity,

            "semantic_similarity": semantic_similarity,

            "relevance_factor": relevance,

            "independence_factor": (
                ACCOUNT_INDEPENDENCE_FACTOR
            ),

            "duplicate_status": "unique",

            "is_duplicate": False
        }

        reporter_id = candidate.user_id

        existing = best_matches.get(reporter_id)

        if (
            existing is None
            or relevance > existing["relevance_factor"]
        ):

            best_matches[reporter_id] = match

    return list(best_matches.values())