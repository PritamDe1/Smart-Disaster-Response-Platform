
import sys
import json
from pathlib import Path
from datetime import datetime, timezone

BACKEND_DIR = (
    Path(__file__).resolve().parent
    / "smart-disaster-response"
    / "backend"
)

sys.path.insert(0, str(BACKEND_DIR))

from models.report import CitizenReport
from services.evidence_assessment_services import assess_report_evidence

# Sample citizen report for local testing
report = CitizenReport(
    report_id="INC001",
    disaster_type="flooding",
    location="Cuttack, Odisha",
    latitude=20.4625,
    longitude=85.8828,
    incident_details="Heavy flooding has affected several streets.",
    incident_time=datetime.now(timezone.utc).isoformat()
)

print("Starting complete evidence assessment...")

result = assess_report_evidence(
    report=report,
    news_page_size=2
)

print("\nCOMPLETE EVIDENCE ASSESSMENT:\n")
print(json.dumps(result, indent=4, default=str))

print("\n------------- SUMMARY -------------")

print(
    "News status:",
    result["news_evidence"]["status"]
)

print(
    "Weather status:",
    result["weather_evidence"]["status"]
)

print(
    "Confidence assessment:",
    json.dumps(
        result.get("confidence_assessment"),
        indent=4,
        default=str
    )
)
