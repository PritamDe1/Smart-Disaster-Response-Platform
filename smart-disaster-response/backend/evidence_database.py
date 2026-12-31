
import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from database_models import (
    EvidenceAssessment,
    EvidenceItem,
    AssessmentJob
)


# =====================================================
# 1. CREATE A BACKGROUND ASSESSMENT JOB
# =====================================================

def create_assessment_job(db: Session, report_id: int):

    job = AssessmentJob(
        report_id=report_id,
        status="pending",
        attempts=0
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return job


# =====================================================
# 2. UPDATE ASSESSMENT STATUS
# =====================================================

def update_job_status(
    db: Session,
    job_id: int,
    status: str,
    error: str = None
):

    job = db.query(AssessmentJob).filter(
        AssessmentJob.id == job_id
    ).first()

    if job is None:
        return None

    job.status = status
    job.error = error
    job.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(job)

    return job


# =====================================================
# 3. SAVE OR UPDATE CONFIDENCE ASSESSMENT
# =====================================================

def save_confidence_assessment(
    db: Session,
    report_id: int,
    assessment_result: dict,
    commit: bool = True
):

    confidence_data = assessment_result.get(
        "confidence_assessment", {}
    )

    score = confidence_data.get("confidence_score")

    if score is None:
        score = confidence_data.get("score")

    scoring_version = confidence_data.get(
        "scoring_version"
    )

    assessment = db.query(EvidenceAssessment).filter(
        EvidenceAssessment.report_id == report_id
    ).first()

    if assessment is None:

        assessment = EvidenceAssessment(
            report_id=report_id
        )

        db.add(assessment)

    assessment.confidence_score = score
    assessment.assessment_status = "completed"
    assessment.scoring_version = scoring_version
    assessment.assessment_details = json.dumps(
        assessment_result,
        default=str
    )
    assessment.last_updated = datetime.now(timezone.utc)

    if commit:
        db.commit()
        db.refresh(assessment)
    else:
        db.flush()

    return assessment


# =====================================================
# 4. SAVE INDIVIDUAL EVIDENCE ITEMS
# =====================================================


def save_evidence_items(
    db,
    report_id,
    evidence_items,
    replace_existing=False,
    commit=True
):
    saved_items = []

    try:
        # Replace previous evidence when reassessing a report
        if replace_existing:
            db.query(EvidenceItem).filter(
                EvidenceItem.report_id == report_id
            ).delete(synchronize_session=False)

        for item in evidence_items:
            if not isinstance(item, dict):
                continue

            evidence = EvidenceItem(
                report_id=report_id,

                evidence_category=(
                    item.get("source_type")
                    or item.get("category")
                    or item.get("evidence_category")
                    or "unknown"
                ),

                source_name=(
                    item.get("source_name")
                    or item.get("publisher")
                    or item.get("evidence_source")
                    or item.get("source")
                ),

                source_url=(
                    item.get("source_url")
                    or item.get("url")
                ),

                evidence_type=(
                    item.get("evidence_type")
                    or item.get("type")
                ),

                assessment=(
                    item.get("assessment")
                    or item.get("status")
                ),

                relevance_factor=item.get("relevance_factor"),

                reliability_factor=item.get(
                    "reliability_factor"
                ),

                evidence_details=json.dumps(
                    item,
                    default=str
                )
            )

            db.add(evidence)
            saved_items.append(evidence)

        if commit:
            db.commit()
        else:
            db.flush()

        return saved_items

    except Exception:
        db.rollback()
        raise

# =====================================================
# 5. UPDATE ASSESSMENT STATUS
# =====================================================

def update_assessment_status(
    db: Session,
    report_id: int,
    status: str,
    error: str = None
):

    assessment = db.query(EvidenceAssessment).filter(
        EvidenceAssessment.report_id == report_id
    ).first()

    if assessment is None:

        assessment = EvidenceAssessment(
            report_id=report_id
        )

        db.add(assessment)

    assessment.assessment_status = status

    if error:
        assessment.assessment_details = json.dumps({
            "error": error
        })

    assessment.last_updated = datetime.now(timezone.utc)

    db.commit()
    db.refresh(assessment)

    return assessment
