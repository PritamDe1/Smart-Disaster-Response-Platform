
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    ForeignKey,
    DateTime
)
from sqlalchemy.sql import func

from database import Base
from datetime import datetime, timezone

# =====================================================
# USER ACCOUNT TABLE
# =====================================================

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(String(255), nullable=False)

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None),
        nullable=False
    )
# =====================================================
# 1. EXISTING CITIZEN REPORT TABLE
# =====================================================

class DisasterReport(Base):
    __tablename__ = "disaster_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )
    name = Column(String(100), nullable=True)
    location = Column(String(200), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    incident_time = Column(DateTime, nullable=True)

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc).replace(tzinfo=None),
        nullable=True
    )
    disaster_type = Column(String(100), nullable=False)
    severity = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)

    nlp_label = Column(String(100), nullable=True)
    nlp_confidence = Column(String(50), nullable=True)

    status = Column(String(50), default="Pending")


# =====================================================
# 2. CONFIDENCE ASSESSMENT TABLE
# =====================================================

class EvidenceAssessment(Base):
    __tablename__ = "evidence_assessments"

    id = Column(Integer, primary_key=True, index=True)

    report_id = Column(
        Integer,
        ForeignKey("disaster_reports.id"),
        unique=True,
        nullable=False,
        index=True
    )

    confidence_score = Column(Float, nullable=True)

    assessment_status = Column(
        String(50),
        default="pending",
        nullable=False
    )

    scoring_version = Column(String(20), nullable=True)

    assessment_details = Column(Text, nullable=True)

    last_updated = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


# =====================================================
# 3. INDIVIDUAL EVIDENCE TABLE
# =====================================================

class EvidenceItem(Base):
    __tablename__ = "evidence_items"

    id = Column(Integer, primary_key=True, index=True)

    report_id = Column(
        Integer,
        ForeignKey("disaster_reports.id"),
        nullable=False,
        index=True
    )

    evidence_category = Column(String(50), nullable=False)

    source_name = Column(String(200), nullable=True)

    source_url = Column(Text, nullable=True)

    evidence_type = Column(String(100), nullable=True)

    assessment = Column(String(100), nullable=True)

    relevance_factor = Column(Float, nullable=True)

    reliability_factor = Column(Float, nullable=True)

    evidence_details = Column(Text, nullable=True)

    collected_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# =====================================================
# 4. BACKGROUND ASSESSMENT JOB TABLE
# =====================================================

class AssessmentJob(Base):
    __tablename__ = "assessment_jobs"

    id = Column(Integer, primary_key=True, index=True)

    report_id = Column(
        Integer,
        ForeignKey("disaster_reports.id"),
        nullable=False,
        index=True
    )

    status = Column(
        String(50),
        default="pending",
        nullable=False
    )

    attempts = Column(Integer, default=0)

    error = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
