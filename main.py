
from fastapi import FastAPI, HTTPException, Query

from app.models.report import CitizenReport

from app.services.weather_services import get_current_weather
from app.services.news_services import search_news
from app.services.news_analysis_services import analyze_news_search
from app.services.evidence_assessment_services import assess_report_evidence


app = FastAPI(
    title="Disaster Corroboration System",
    description="Backend API for disaster incident reporting and corroboration",
    version="1.0.0"
)


# ------------------------------------------
# 1. Home endpoint
# ------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Disaster Corroboration System API is running!"
    }


# ------------------------------------------
# 2. Health check endpoint
# ------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# ------------------------------------------
# 3. Weather endpoint
# ------------------------------------------

@app.get("/weather")
def get_weather(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):
    try:
        weather = get_current_weather(latitude, longitude)
        return weather

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )


# ------------------------------------------
# 4. News search endpoint
# ------------------------------------------

@app.get("/news/search")
def get_news(
    q: str = Query(..., min_length=2),
    page_size: int = Query(10, ge=1, le=100)
):
    try:
        return search_news(q, page_size)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )


# ------------------------------------------
# 5. News analysis endpoint
# ------------------------------------------

@app.get("/news/analyze")
def analyze_news_endpoint(
    q: str = Query(..., min_length=2),
    page_size: int = Query(5, ge=1, le=10)
):
    try:
        return analyze_news_search(q, page_size)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )


# ------------------------------------------
# 6. Complete report evidence assessment
# ------------------------------------------

@app.post("/reports/assess")
def assess_citizen_report(report: CitizenReport):

    try:
        result = assess_report_evidence(
            report=report
        )

        return result

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Report assessment failed: {str(error)}"
        )
