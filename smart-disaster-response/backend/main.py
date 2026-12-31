
import json
import numpy as np
import tensorflow as tf

from pathlib import Path
from io import BytesIO
from PIL import Image

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
import database_models as models

from pydantic import BaseModel
from nlp_service import predict_disaster_text

from sqlalchemy.orm import Session
from fastapi import Depends
from database import get_db
from datetime import datetime, timezone
from pydantic import Field
from models.report import CitizenReport
from services.geocoding_services import geocode_location
from services.confidence_update_services import update_report_confidence

from evidence_database import (
    save_confidence_assessment,
    save_evidence_items,
    update_assessment_status
)
from services.auth_services import (
    router as auth_router,
    get_current_user
)
# Locate the backend folder
BASE_DIR = Path(__file__).resolve().parent

# Load the trained AI model
MODEL_PATH = BASE_DIR / "disaster_detection_model.keras"
CLASS_PATH = BASE_DIR / "class_names.json"

try:
    model = tf.keras.models.load_model(
        MODEL_PATH,
        custom_objects={
            "preprocess_input": tf.keras.applications.mobilenet_v2.preprocess_input
        },
        compile=False,
        safe_mode=False
    )
    print("Image classification model loaded successfully.")

except Exception as e:
    model = None
    print(f"WARNING: Image classification model could not be loaded: {e}")
    print("Text-based disaster reporting and corroboration can still run.")

with open(CLASS_PATH, "r") as f:
    class_names = json.load(f)


# Create FastAPI application
app = FastAPI(title="Smart Disaster Response AI API")
app.include_router(auth_router)

# Allow our React frontend to communicate with Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Smart Disaster Response AI Backend is running!"
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    # Check whether the image model loaded successfully
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Image classification model is currently unavailable."
        )

    if file.content_type not in [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image."
        )

    try:
        image_bytes = await file.read()

        image = Image.open(BytesIO(image_bytes)).convert("RGB")
        image = image.resize((224, 224))

        image_array = np.array(image, dtype=np.float32)
        image_array = np.expand_dims(image_array, axis=0)

        predictions = model.predict(image_array, verbose=0)[0]

        predicted_index = int(np.argmax(predictions))
        predicted_class = class_names[predicted_index]
        confidence = float(predictions[predicted_index]) * 100

        return {
            "predicted_class": predicted_class,
            "confidence": round(confidence, 2),
            "all_predictions": {
                class_names[i]: round(float(predictions[i]) * 100, 2)
                for i in range(len(class_names))
            }
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )



from pydantic import BaseModel
from nlp_service import predict_disaster_text


class TextPredictionRequest(BaseModel):
    text: str


@app.post("/predict-text")
async def predict_text(request: TextPredictionRequest):
    try:
        result = predict_disaster_text(request.text)
        return result
    except ValueError as e:
        return {"error": str(e)}


from pydantic import BaseModel
from nlp_service import predict_disaster_text


class TextPredictionRequest(BaseModel):
    text: str


@app.post("/predict-text")

async def predict_text(request: TextPredictionRequest):
    try:
        result = predict_disaster_text(request.text)
        return result

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Text prediction failed: {str(e)}"
        )


# Create database tables
Base.metadata.create_all(bind=engine)



class TextPredictionRequest(BaseModel):
    text: str


@app.post("/predict-text")
async def predict_text(request: TextPredictionRequest):
    try:
        result = predict_disaster_text(request.text)
        return result

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Text prediction failed: {str(e)}"
        )

from pydantic import BaseModel



class ReportCreate(BaseModel):
    name: str = ""
    location: str = Field(min_length=2)
    disaster_type: str = Field(min_length=2)
    severity: str
    description: str = Field(min_length=5)

    incident_time: datetime | None = None

    ai_prediction: str = ""
    confidence_score: str = ""




@app.post("/reports")
def create_report(
    report: ReportCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # 1. Normalize incident timestamp to UTC
    incident_time_utc = None

    if report.incident_time is not None:
        if report.incident_time.utcoffset() is None:
            raise HTTPException(
                status_code=422,
                detail="Incident time must include a timezone."
            )

        incident_time_utc = report.incident_time.astimezone(
            timezone.utc
        )

    # 2. Run existing NLP classification
    nlp_result = predict_disaster_text(report.description)

    # 3. Determine geographical coordinates
    latitude = None
    longitude = None
    geocoded_location = None
    geocoding_status = "pending"

    try:
        coordinates = geocode_location(report.location)

        if coordinates:
            latitude = coordinates["latitude"]
            longitude = coordinates["longitude"]
            geocoded_location = coordinates.get("display_name")
            geocoding_status = "completed"

        else:
            geocoding_status = "not_found"

    except Exception:
        geocoding_status = "failed"

    # 4. Store citizen report
    new_report = models.DisasterReport(
        user_id=current_user.id,
        name=current_user.name,
        location=report.location,
        latitude=latitude,
        longitude=longitude,
        incident_time=(
            incident_time_utc.replace(tzinfo=None)
            if incident_time_utc is not None
            else None
        ),
        disaster_type=report.disaster_type,
        severity=report.severity,
        description=report.description,
        nlp_label=nlp_result["prediction"],
        nlp_confidence=str(nlp_result["confidence"])
    )

    db.add(new_report)
    db.commit()
    db.refresh(new_report)

    # 5. Normalize disaster type for matching
    disaster_type = new_report.disaster_type.strip().lower()

    if disaster_type == "flood":
        disaster_type = "flooding"

    # 6. Create corroboration report
    assessment_report = CitizenReport(
        report_id=str(new_report.id),
        disaster_type=disaster_type,
        location=new_report.location,
        incident_details=new_report.description,
        latitude=new_report.latitude,
        longitude=new_report.longitude,
        incident_time=incident_time_utc
    )


    # 4. Run evidence corroboration
    assessment_result = update_report_confidence(
        assessment_report,
        db=db,
        primary_db_report=new_report
    )

    if assessment_result["status"] == "completed":

        # 5. Save confidence assessment
        saved_assessment = save_confidence_assessment(
            db,
            new_report.id,
            assessment_result
        )

        # 6. Save individual evidence items
        full_result = assessment_result.get(
            "evidence_assessment", {}
        )

        normalized = full_result.get(
            "normalized_evidence", {}
        )

        evidence_items = normalized.get(
            "evidence_items", []
        )

        if evidence_items:
            save_evidence_items(
                db,
                new_report.id,
                evidence_items
            )

        confidence_score = saved_assessment.confidence_score

    else:
        # Report is saved even if external assessment fails
        update_assessment_status(
            db,
            new_report.id,
            "failed",
            assessment_result.get("error")
        )

        confidence_score = None

    # 7. Return report and assessment result
    return {
        "message": "Report saved successfully",
        "report_id": new_report.id,
        "report_status": new_report.status,
        "nlp_prediction": nlp_result["prediction"],
        "nlp_confidence": nlp_result["confidence"],
        "assessment_status": assessment_result["status"],
        "confidence_score": confidence_score,
        "assessment_error": assessment_result.get("error"),
        "latitude": new_report.latitude,
        "longitude": new_report.longitude,
        "geocoding_status": geocoding_status,
        "geocoded_location": geocoded_location
    }
@app.get("/reports/{report_id}/assessment")
def get_report_assessment(
    report_id: int,
    db: Session = Depends(get_db)
):
    assessment = db.query(
        models.EvidenceAssessment
    ).filter(
        models.EvidenceAssessment.report_id == report_id
    ).first()

    if not assessment:
        raise HTTPException(
            status_code=404,
            detail="Assessment not found"
        )

    evidence = db.query(
        models.EvidenceItem
    ).filter(
        models.EvidenceItem.report_id == report_id
    ).all()

    return {
        "report_id": report_id,
        "confidence_score": assessment.confidence_score,
        "assessment_status": assessment.assessment_status,
        "assessment_details": assessment.assessment_details,
        "evidence_items": [
            {
                "category": item.evidence_category,
                "source": item.source_name,
                "url": item.source_url,
                "type": item.evidence_type,
                "assessment": item.assessment
            }
            for item in evidence
        ]

    }

@app.post("/reports/{report_id}/reassess")
def reassess_report(
    report_id: int,
    db: Session = Depends(get_db)
):

    # Retrieve the existing citizen report
    report = db.query(models.DisasterReport).filter(
        models.DisasterReport.id == report_id
    ).first()

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    # Restore the UTC timezone of the saved incident time
    incident_time = report.incident_time

    if incident_time is not None:
        if incident_time.tzinfo is None:
            incident_time = incident_time.replace(
                tzinfo=timezone.utc
            )
        else:
            incident_time = incident_time.astimezone(
                timezone.utc
            )

    # Normalize disaster type
    disaster_type = report.disaster_type.strip().lower()

    if disaster_type == "flood":
        disaster_type = "flooding"

    # Adapt the existing report
    assessment_report = CitizenReport(
        report_id=str(report.id),
        disaster_type=disaster_type,
        location=report.location,
        incident_details=report.description,
        latitude=report.latitude,
        longitude=report.longitude,
        incident_time=incident_time
    )

    # Perform the assessment again
    result = update_report_confidence(
        assessment_report,
        db=db,
        primary_db_report=report
    )

    if result["status"] != "completed":
        raise HTTPException(
            status_code=503,
            detail="Reassessment failed. Previous assessment retained."
        )

    full_result = result.get("evidence_assessment") or {}

    news = full_result.get("news_evidence", {})
    weather = full_result.get("weather_evidence", {})

    # Avoid overwriting the previous assessment
    # when an external evidence service fails
    if (
        news.get("status") == "failed"
        or news.get("analysis_status") == "partial"
        or weather.get("status") == "failed"
    ):
        raise HTTPException(
            status_code=503,
            detail=(
                "Evidence collection was incomplete. "
                "Previous assessment retained."
            )
        )

    normalized = full_result.get(
        "normalized_evidence", {}
    )

    evidence_items = normalized.get(
        "evidence_items", []
    )

    try:
        saved_assessment = save_confidence_assessment(
            db,
            report_id,
            result,
            commit=False
        )

        save_evidence_items(
            db,
            report_id,
            evidence_items,
            replace_existing=True,
            commit=False
        )

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Could not save reassessment results."
        )

    return {
        "message": "Reassessment completed",
        "report_id": report_id,
        "assessment_status": saved_assessment.assessment_status,
        "confidence_score": saved_assessment.confidence_score,
        "news_analysis_status": news.get("analysis_status"),
        "articles_analyzed": news.get("articles_analyzed"),
        "weather_status": weather.get("status"),
        "evidence_count": len(evidence_items)
    }
@app.get("/reports")
def list_reports(db: Session = Depends(get_db)):

    rows = (
        db.query(
            models.DisasterReport,
            models.EvidenceAssessment
        )
        .outerjoin(
            models.EvidenceAssessment,
            models.DisasterReport.id
            == models.EvidenceAssessment.report_id
        )
        .order_by(models.DisasterReport.id.desc())
        .all()
    )

    reports = []

    for report, assessment in rows:

        details = {}

        if assessment and assessment.assessment_details:

            try:
                details = json.loads(
                    assessment.assessment_details
                )
            except (ValueError, TypeError):
                details = {}

        evidence = details.get(
            "evidence_assessment"
        ) or {}

        overall = evidence.get(
            "overall_assessment"
        ) or {}

        incident_time = report.incident_time

        if incident_time is not None:

            if incident_time.tzinfo is None:
                incident_time = incident_time.replace(
                    tzinfo=timezone.utc
                )

            incident_time = incident_time.isoformat()

        reports.append({

            "report_id": report.id,

            "disaster_type": report.disaster_type,

            "location": report.location,

            "severity": report.severity,

            "incident_time": incident_time,

            "reporter_type": (
                "Registered account"
                if report.user_id is not None
                else "Unverified reporter"
            ),

            "report_status": report.status,

            "confidence_score": (
                assessment.confidence_score
                if assessment else None
            ),

            "assessment_status": (
                assessment.assessment_status
                if assessment else "pending"
            ),

            "overall_assessment": overall.get(
                "final_assessment"
            ),

            "requires_review": details.get(
                "confidence_assessment", {}
            ).get("requires_review", False)

        })

    return {
        "total_reports": len(reports),
        "reports": reports
    }