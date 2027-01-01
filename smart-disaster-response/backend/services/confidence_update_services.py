from datetime import datetime, timezone

from services.evidence_assessment_services import (
    assess_report_evidence
)

from services.community_matching_services import (
    collect_community_reports
)


def update_report_confidence(
    report,
    db=None,
    primary_db_report=None
):

    """
    Reassess a disaster report using available
    external and community evidence.
    """

    try:

        # ---------------------------------------------
        # Collect community evidence
        # ---------------------------------------------

        community_evidence = {
            "status": "not_assessed",
            "matches": []
        }

        if db is not None and primary_db_report is not None:

            if primary_db_report.user_id is None:

                community_evidence["status"] = "skipped"
                community_evidence["reason"] = (
                    "Primary report has no registered account."
                )

            elif (
                primary_db_report.latitude is None
                or primary_db_report.longitude is None
                or primary_db_report.incident_time is None
            ):

                community_evidence["status"] = "skipped"
                community_evidence["reason"] = (
                    "Coordinates or incident time unavailable."
                )

            else:

                matches = collect_community_reports(
                    db=db,
                    primary_report=primary_db_report
                )

                community_evidence = {
                    "status": "completed",
                    "matched_count": len(matches),
                    "matches": matches
                }

        # ---------------------------------------------
        # Run complete evidence assessment
        # ---------------------------------------------

        assessment_result = assess_report_evidence(
            report,
            community_evidence=community_evidence
        )

        confidence_assessment = assessment_result.get(
            "confidence_assessment",
            {}
        )

        return {

            "report_id": report.report_id,

            "status": "completed",

            "confidence_assessment": confidence_assessment,

            "evidence_assessment": assessment_result,

            "updated_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "error": None
        }

    except Exception as error:

        return {

            "report_id": report.report_id,

            "status": "failed",

            "confidence_assessment": None,

            "evidence_assessment": None,

            "updated_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "error": str(error)
        }