
from datetime import datetime, timezone

from app.services.evidence_assessment_services import (
    assess_report_evidence
)


def update_report_confidence(report):
    """
    Reassess a disaster report using available external evidence
    and return its latest confidence assessment.

    This function can later be called by a background worker
    whenever new evidence needs to be collected.
    """

    try:

        # Run the complete evidence assessment.
        assessment_result = assess_report_evidence(report)

        # Extract the calculated confidence assessment.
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
