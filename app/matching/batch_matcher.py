
from collections import Counter

from app.matching.matcher import match_report_with_article

from app.matching.deduplication import (
    detect_duplicate_articles
)


def match_report_with_articles(
    report,
    articles,
    max_date_difference_days=3
):
    """
    Compare one citizen report against multiple
    analysed news articles and identify duplicates
    and potential contradictory evidence.
    """

    article_matches = []

    # ------------------------------------------
    # STEP 1: Detect duplicate articles
    # ------------------------------------------

    duplicate_result = detect_duplicate_articles(articles)

    duplicate_records = {
        item["article_index"]: item
        for item in duplicate_result["articles"]
    }

    # ------------------------------------------
    # STEP 2: Match every article against report
    # ------------------------------------------

    for index, article in enumerate(articles, start=1):

        result = match_report_with_article(
            report=report,
            article=article,
            max_date_difference_days=max_date_difference_days
        )

        duplicate_info = duplicate_records[index]

        # Attach duplicate information
        result["article_index"] = index

        result["duplicate_status"] = (
            duplicate_info["duplicate_status"]
        )

        result["duplicate_of"] = (
            duplicate_info["duplicate_of"]
        )

        result["duplicate_reason"] = (
            duplicate_info["reason"]
        )

        article_matches.append(result)

    # ------------------------------------------
    # STEP 3: Count evidence assessments
    # ------------------------------------------

    assessment_counts = Counter(
        item["assessment"]
        for item in article_matches
    )

    # ------------------------------------------
    # STEP 4: Separate duplicate records
    # ------------------------------------------

    confirmed_duplicates = [
        item for item in article_matches
        if item["duplicate_status"] == "confirmed_duplicate"
    ]

    possible_duplicates = [
        item for item in article_matches
        if item["duplicate_status"] == "possible_duplicate"
    ]

    candidate_support_after_deduplication = sum(
        1
        for item in article_matches
        if (
            item["assessment"] == "candidate_support"
            and item["duplicate_status"] != "confirmed_duplicate"
        )
    )

    possible_duplicate_support = sum(
        1
        for item in possible_duplicates
        if item["assessment"] == "candidate_support"
    )

    # ------------------------------------------
    # STEP 5: Publisher information
    # ------------------------------------------

    publishers = sorted({
        item["evidence_source"]
        for item in article_matches
        if item["evidence_source"]
    })

    publishers_after_confirmed_deduplication = sorted({

        item["evidence_source"]

        for item in article_matches

        if (
            item["evidence_source"]
            and item["duplicate_status"] != "confirmed_duplicate"
        )

    })

    # ------------------------------------------
    # STEP 6: Detect potential contradictions
    # ------------------------------------------

    potential_contradictions = [
        item
        for item in article_matches
        if (
            item.get("contradiction_assessment", {}).get(
                "is_contradiction", False
            )
        )
    ]

    potential_contradictions_after_deduplication = [
        item
        for item in potential_contradictions
        if item["duplicate_status"] != "confirmed_duplicate"
    ]

    contradiction_summary = [
        {
            "article_index": item["article_index"],
            "evidence_source": item.get("evidence_source"),
            "status": item["contradiction_assessment"].get("status"),
            "evidence_type": item["contradiction_assessment"].get(
                "evidence_type"
            ),
            "reason": item["contradiction_assessment"].get("reason")
        }
        for item in potential_contradictions_after_deduplication
    ]

    # ------------------------------------------
    # STEP 7: Return combined assessment
    # ------------------------------------------

    return {

        "report_id": getattr(report, "report_id", None),

        "total_articles_received": len(article_matches),

        "assessment_counts": dict(assessment_counts),

        "candidate_support_count": candidate_support_after_deduplication,

        "candidate_support_raw_count": assessment_counts.get(
            "candidate_support", 0
        ),

        "possible_duplicate_support_count": possible_duplicate_support,

        "context_only_count": assessment_counts.get(
            "context_only", 0
        ),

        "background_only_count": assessment_counts.get(
            "background_only", 0
        ),

        "not_relevant_count": assessment_counts.get(
            "not_relevant", 0
        ),

        "review_required_count": assessment_counts.get(
            "requires_review", 0
        ),

        "confirmed_duplicate_count": len(confirmed_duplicates),

        "possible_duplicate_count": len(possible_duplicates),

        "publishers_found": publishers,

        "publishers_after_confirmed_deduplication": (
            publishers_after_confirmed_deduplication
        ),

        "potential_contradiction_count": len(
            potential_contradictions_after_deduplication
        ),

        "potential_contradiction_raw_count": len(
            potential_contradictions
        ),

        "potential_contradictions": contradiction_summary,

        "article_matches": article_matches,

        "duplicate_summary": duplicate_result,

        "note": (
            "Confirmed URL duplicates are excluded from adjusted "
            "candidate-support and potential-contradiction counts. "
            "Possible duplicates are flagged for review. Potential "
            "contradictions require further verification and do not "
            "automatically establish that a citizen report is false. "
            "Publisher diversity does not establish independent reporting."
        )

    }
