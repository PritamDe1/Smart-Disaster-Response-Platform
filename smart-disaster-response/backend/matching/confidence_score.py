
from collections import defaultdict
from math import isfinite
from typing import Any, Dict, Iterable, Optional
from urllib.parse import urlparse


# ============================================================
# CONFIDENCE SCORING MODEL - VERSION 1.0
# ============================================================

SCORING_VERSION = "1.0"

# Maximum positive contribution from each evidence category.
CATEGORY_CAPS = {
    "official": 30.0,
    "news": 30.0,
    "weather": 20.0,
    "community": 20.0,
}

# Maximum deduction for verified contradictory evidence.
MAX_NEGATIVE_POINTS = 40.0

# Base contribution for different evidence types.
BASE_POINTS = {
    "official_confirmation": 30.0,
    "actual_event": 22.0,
    "warning": 8.0,
    "forecast": 3.0,
    "observed_weather": 10.0,
    "weather_forecast": 3.0,
    "community_report": 5.0,
}

# Initial source reliability assumptions.
SOURCE_RELIABILITY = {
    "official": 1.0,
    "established_news": 0.8,
    "weather_provider": 0.8,
    "unknown": 0.4,
}

# Relevance derived from existing matcher assessments.
ASSESSMENT_RELEVANCE = {
    "candidate_support": 1.0,
    "needs_location_review": 0.5,
    "needs_review": 0.5,
    "context_only": 0.25,
    "background_only": 0.0,
    "not_relevant": 0.0,
    "unclassified": 0.0,
}

# Verified contradictions can reduce the score.
CONTRADICTION_PENALTIES = {
    "official_denial": 30.0,
    "verified_official_denial": 30.0,
    "verified_contradiction": 20.0,
}


# ============================================================
# 1. GENERAL HELPER FUNCTIONS
# ============================================================

def normalize(value: Any) -> str:
    """Convert a value into a normalized lowercase string."""

    if value is None:
        return ""

    return str(value).strip().lower()


def clamp_factor(value: Any, default: float = 0.0) -> float:
    """Keep a scoring factor between 0 and 1."""

    try:
        factor = float(value)

        if not isfinite(factor):
            return default

        return max(0.0, min(1.0, factor))

    except (TypeError, ValueError):
        return default


def get_relevance_factor(item: Dict[str, Any]) -> float:
    """
    Get relevance from an explicit factor or an existing
    matcher assessment.
    """

    if item.get("relevance_factor") is not None:
        return clamp_factor(item["relevance_factor"])

    assessment = normalize(item.get("assessment"))

    return ASSESSMENT_RELEVANCE.get(assessment, 0.0)


def get_source_reliability(item: Dict[str, Any]) -> float:
    """Get source reliability from the evidence record."""

    if "source_reliability" in item:
        return clamp_factor(item["source_reliability"])

    source_tier = normalize(item.get("source_tier"))

    if source_tier in SOURCE_RELIABILITY:
        return SOURCE_RELIABILITY[source_tier]

    source_type = normalize(item.get("source_type"))

    if source_type == "official":
        return SOURCE_RELIABILITY["official"]

    if source_type == "weather":
        return SOURCE_RELIABILITY["weather_provider"]

    if source_type == "news":
        return SOURCE_RELIABILITY["established_news"]

    return SOURCE_RELIABILITY["unknown"]


def get_publisher_key(item: Dict[str, Any]) -> Optional[str]:
    """
    Identify the publisher/source responsible for an item.

    This helps prevent repeated articles from the same
    publisher from artificially increasing confidence.
    """

    publisher = (
        item.get("publisher_key")
        or item.get("publisher")
        or item.get("source_name")
        or item.get("source_id")
    )

    if publisher:
        return normalize(publisher)

    source_url = item.get("source_url") or item.get("url")

    if source_url:
        hostname = urlparse(str(source_url)).hostname

        if hostname:
            return hostname.lower().removeprefix("www.")

    return None


# ============================================================
# 2. EVIDENCE CLASSIFICATION
# ============================================================

def get_evidence_category(item: Dict[str, Any]) -> str:
    """Determine which scoring category an item belongs to."""

    source_type = normalize(item.get("source_type"))
    evidence_type = normalize(item.get("evidence_type"))

    if source_type == "weather":
        return "weather"

    if (
        source_type == "official"
        or evidence_type in {
            "official_confirmation",
            "official_denial",
            "verified_official_denial",
        }
    ):
        return "official"

    return "news"


def get_base_points(item: Dict[str, Any]) -> float:
    """Determine the base points for an evidence item."""

    source_type = normalize(item.get("source_type"))
    evidence_type = normalize(item.get("evidence_type"))
    if source_type == "official" and evidence_type == "actual_event":
        return BASE_POINTS["official_confirmation"]

    if source_type == "weather":
        if evidence_type in {
            "observed_weather",
            "actual_event",
            "supporting_weather_evidence",
        }:
            return BASE_POINTS["observed_weather"]

        if evidence_type in {"forecast", "weather_forecast"}:
            return BASE_POINTS["weather_forecast"]

        return 0.0

    if evidence_type == "official_confirmation":
        return BASE_POINTS["official_confirmation"]

    if evidence_type == "actual_event":
        return BASE_POINTS["actual_event"]

    if evidence_type == "warning":
        return BASE_POINTS["warning"]

    if evidence_type == "forecast":
        return BASE_POINTS["forecast"]

    return 0.0


# ============================================================
# 3. RELEVANCE AND DUPLICATE CHECKS
# ============================================================

def is_usable_evidence(item: Dict[str, Any]) -> bool:
    """Determine whether an item is eligible for scoring."""

    duplicate_status = normalize(item.get("duplicate_status"))

    if duplicate_status == "confirmed_duplicate":
        return False

    if item.get("is_duplicate") is True:
        return False

    if item.get("duplicate_of"):
        return False

    return True


def calculate_evidence_contribution(
    item: Dict[str, Any],
    independence_factor: float = 1.0,
) -> Dict[str, Any]:
    """
    Calculate the contribution of one external evidence item.

    Formula:
        Base points * relevance * reliability * independence
    """

    category = get_evidence_category(item)

    base_points = get_base_points(item)
    relevance = get_relevance_factor(item)
    reliability = get_source_reliability(item)

    independence = clamp_factor(independence_factor)

    contribution = (
        base_points
        * relevance
        * reliability
        * independence
    )

    return {
        "evidence_id": item.get("evidence_id") or item.get("id"),
        "source_name": (
            item.get("source_name")
            or item.get("publisher")
            or "Unknown source"
        ),
        "category": category,
        "evidence_type": item.get("evidence_type"),
        "base_points": round(base_points, 2),
        "relevance_factor": round(relevance, 2),
        "reliability_factor": round(reliability, 2),
        "independence_factor": round(independence, 2),
        "contribution": round(contribution, 2),
    }


# ============================================================
# 4. CITIZEN REPORT CONTRIBUTIONS
# ============================================================

def calculate_community_contribution(
    citizen_reports: Iterable[Dict[str, Any]],
    primary_report_id: Optional[str] = None,
) -> Dict[str, Any]:

    # Keep only the strongest contribution per account.
    best_contributions = {}

    skipped_missing_identity = 0
    skipped_duplicates = 0

    for report in citizen_reports or []:

        report_id = report.get("report_id")

        if not report_id:
            continue

        # Exclude the original report.
        if report.get("is_primary") is True:
            continue

        if (
            primary_report_id is not None
            and str(report_id) == str(primary_report_id)
        ):
            continue

        # Only qualifying supporting reports can contribute.
        if normalize(report.get("assessment")) != "candidate_support":
            continue

        if report.get("is_duplicate") is True:

            skipped_duplicates += 1
            continue

        if normalize(report.get("duplicate_status")) not in {
            "unique",
            "not_duplicate"
        }:

            skipped_duplicates += 1
            continue

        reporter_id = (
            report.get("reporter_id")
            or report.get("reporter_key")
        )

        if not reporter_id:

            skipped_missing_identity += 1
            continue

        reporter_id = str(reporter_id)

        # Missing factors must not automatically
        # receive maximum points.

        relevance = clamp_factor(
            report.get("relevance_factor", 0.0)
        )

        independence = clamp_factor(
            report.get("independence_factor", 0.0)
        )

        if relevance <= 0 or independence <= 0:
            continue

        base_points = BASE_POINTS["community_report"]

        contribution = (
            base_points
            * relevance
            * independence
        )

        contribution_data = {

            "report_id": report_id,

            "base_points": base_points,

            "relevance_factor": round(relevance, 2),

            "independence_factor": round(independence, 2),

            "contribution": round(contribution, 2)
        }

        existing = best_contributions.get(reporter_id)

        if existing is not None:

            skipped_duplicates += 1

        if (
            existing is None
            or contribution > existing["raw_contribution"]
        ):

            best_contributions[reporter_id] = {
                "raw_contribution": contribution,
                "details": contribution_data
            }

    contributions = [
        item["details"]
        for item in best_contributions.values()
    ]

    total = sum(
        item["raw_contribution"]
        for item in best_contributions.values()
    )

    capped_total = min(
        total,
        CATEGORY_CAPS["community"]
    )

    return {
        "total": round(capped_total, 2),

        "unique_reporter_count": len(best_contributions),

        "skipped_missing_identity": skipped_missing_identity,

        "skipped_duplicates": skipped_duplicates,

        "contributions": contributions
    }


# ============================================================
# 5. CONTRADICTION PENALTIES
# ============================================================

def calculate_contradiction_penalties(
    evidence_items: Iterable[Dict[str, Any]],
) -> Dict[str, Any]:
    """
    Apply deductions only to explicitly verified contradictions.

    Potential contradictions trigger review but do not
    automatically reduce the confidence score.
    """

    total_penalty = 0.0

    requires_review = False

    contradiction_details = []

    for item in evidence_items or []:

        evidence_type = normalize(item.get("evidence_type"))

        is_potential = (
            item.get("is_contradiction") is True
            or normalize(item.get("status")) == "potential_contradiction"
            or evidence_type in {
                "official_denial",
                "cancelled_event",
                "withdrawn_alert",
                "confirmed_different_location",
            }
        )

        if is_potential:
            requires_review = True

        if item.get("contradiction_verified") is not True:
            if is_potential:
                contradiction_details.append({
                    "evidence_id": item.get("evidence_id") or item.get("id"),
                    "status": "requires_review",
                    "penalty": 0.0,
                    "reason": "Contradiction has not been verified.",
                })

            continue

        penalty_type = normalize(
            item.get("contradiction_type")
            or evidence_type
        )

        penalty = CONTRADICTION_PENALTIES.get(
            penalty_type,
            0.0
        )

        if penalty == 0.0:
            contradiction_details.append({
                "evidence_id": item.get("evidence_id") or item.get("id"),
                "status": "requires_review",
                "penalty": 0.0,
                "reason": "No recognized verified contradiction type.",
            })
            requires_review = True
            continue

        # Do not count confirmed duplicate contradictions twice.
        if not is_usable_evidence(item):
            continue

        total_penalty += penalty

        contradiction_details.append({
            "evidence_id": item.get("evidence_id") or item.get("id"),
            "status": "verified_contradiction",
            "penalty": penalty,
            "reason": item.get("reason"),
        })

    total_penalty = min(
        total_penalty,
        MAX_NEGATIVE_POINTS
    )

    return {
        "total_penalty": round(total_penalty, 2),
        "requires_review": requires_review,
        "details": contradiction_details,
    }


# ============================================================
# 6. MAIN CONFIDENCE SCORE CALCULATION
# ============================================================

def calculate_confidence_score(
    evidence_items: Optional[Iterable[Dict[str, Any]]] = None,
    citizen_reports: Optional[Iterable[Dict[str, Any]]] = None,
    primary_report_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Calculate the overall confidence score.

    Inputs:
        evidence_items:
            Normalized news, official and weather evidence.

        citizen_reports:
            Other citizen reports already matched to the
            same incident.

        primary_report_id:
            ID of the original citizen report.

    Returns:
        Overall score, category contributions,
        evidence explanations and review flags.
    """

    evidence_items = list(evidence_items or [])
    citizen_reports = list(citizen_reports or [])

    category_totals = defaultdict(float)

    evidence_contributions = []

    # Track the strongest contribution from each publisher
    # within each evidence category.
    publisher_contributions = {}

    # Keep verified and potential contradictions separate.
    contradiction_items = []

    skipped_duplicates = 0
    skipped_irrelevant = 0

    # --------------------------------------------------------
    # Process external evidence
    # --------------------------------------------------------

    for item in evidence_items:

        evidence_type = normalize(item.get("evidence_type"))

        if (
            item.get("is_contradiction") is True
            or item.get("contradiction_verified") is True
            or normalize(item.get("status")) == "potential_contradiction"
            or evidence_type in {
                "official_denial",
                "verified_official_denial",
                "verified_contradiction",
                "cancelled_event",
                "withdrawn_alert",
                "confirmed_different_location",
            }
        ):
            contradiction_items.append(item)
            continue

        if not is_usable_evidence(item):
            skipped_duplicates += 1
            continue

        relevance = get_relevance_factor(item)

        if relevance <= 0:
            skipped_irrelevant += 1
            continue

        category = get_evidence_category(item)

        publisher_key = get_publisher_key(item)

        # Without a publisher identity, use a conservative
        # independence factor.
        independence = (
            1.0 if publisher_key else 0.5
        )

        contribution = calculate_evidence_contribution(
            item,
            independence_factor=independence,
        )

        points = contribution["contribution"]

        if points <= 0:
            continue

        # Multiple articles from one publisher should not
        # repeatedly increase confidence.
        if publisher_key:
            key = (category, publisher_key)

            existing = publisher_contributions.get(key)

            if existing is None or points > existing["points"]:
                publisher_contributions[key] = {
                    "points": points,
                    "contribution": contribution,
                }

        else:
            evidence_contributions.append(contribution)

    # Add the strongest contribution from each identified
    # publisher.
    for publisher_item in publisher_contributions.values():
        evidence_contributions.append(
            publisher_item["contribution"]
        )

    # Calculate category totals.
    for item in evidence_contributions:
        category_totals[item["category"]] += item["contribution"]

    # Apply category caps.
    external_category_scores = {}

    for category in ("official", "news", "weather"):

        raw_total = category_totals[category]

        external_category_scores[category] = round(
            min(raw_total, CATEGORY_CAPS[category]),
            2,
        )

    # --------------------------------------------------------
    # Process additional citizen reports
    # --------------------------------------------------------

    community_result = calculate_community_contribution(
        citizen_reports=citizen_reports,
        primary_report_id=primary_report_id,
    )

    # --------------------------------------------------------
    # Process contradictions
    # --------------------------------------------------------

    contradiction_result = calculate_contradiction_penalties(
        contradiction_items
    )

    # --------------------------------------------------------
    # Calculate final score
    # --------------------------------------------------------

    positive_score = (
        sum(external_category_scores.values())
        + community_result["total"]
    )

    negative_score = contradiction_result["total_penalty"]

    final_score = max(
        0.0,
        min(
            100.0,
            positive_score - negative_score
        )
    )

    # --------------------------------------------------------
    # Prepare explanations
    # --------------------------------------------------------

    explanation = []

    if positive_score == 0:
        explanation.append(
            "No qualifying supporting evidence has been assessed yet."
        )

    if community_result["total"] > 0:
        explanation.append(
            "Independent citizen reports contributed to the score."
        )

    if external_category_scores["weather"] > 0:
        explanation.append(
            "Weather observations provided supporting context."
        )

    if skipped_duplicates > 0:
        explanation.append(
            "Confirmed duplicate evidence was excluded."
        )

    if skipped_irrelevant > 0:
        explanation.append(
            "Irrelevant or unclassified evidence was excluded."
        )

    if contradiction_result["requires_review"]:
        explanation.append(
            "Potential contradictory evidence requires human review."
        )

    if negative_score > 0:
        explanation.append(
            "Verified contradictory evidence reduced the score."
        )

    if positive_score == 0 and negative_score == 0:
        explanation.append(
            "Inconclusive or unavailable evidence did not reduce the score."
        )

    return {
        "scoring_version": SCORING_VERSION,

        "confidence_score": round(final_score, 2),

        "positive_evidence_score": round(
            positive_score, 2
        ),

        "negative_evidence_score": round(
            negative_score, 2
        ),

        "category_scores": {
            "official": external_category_scores["official"],
            "news": external_category_scores["news"],
            "weather": external_category_scores["weather"],
            "community": community_result["total"],
        },

        "category_caps": CATEGORY_CAPS,

        "evidence_count": len(evidence_contributions),

        "community_report_count": (
            community_result["unique_reporter_count"]
        ),

        "contradiction_count": len(
            contradiction_result["details"]
        ),

        "requires_review": (
            contradiction_result["requires_review"]
        ),

        "evidence_contributions": evidence_contributions,

        "community_contributions": (
            community_result["contributions"]
        ),

        "contradiction_details": (
            contradiction_result["details"]
        ),

        "skipped_duplicates": skipped_duplicates,

        "skipped_irrelevant": skipped_irrelevant,

        "community_reports_missing_identity": (
            community_result["skipped_missing_identity"]
        ),

        "explanation": explanation,
    }
