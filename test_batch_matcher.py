import json

from app.models.report import CitizenReport

from app.matching.batch_matcher import (
    match_report_with_articles
)


# ==========================================
# 1. CITIZEN REPORT
# ==========================================

report = CitizenReport(

    report_id="INC001",

    disaster_type="flooding",

    location="Cuttack, Odisha",

    incident_details=(
        "Heavy rainfall has caused water "
        "to enter residential areas."
    ),

    incident_time="2026-11-24T10:30:00"

)


# ==========================================
# 2. ANALYSED NEWS ARTICLES
# ==========================================

articles = [

    {
        "source": "News Source A",

        "title": "Flooding in Cuttack",

        "ai_analysis": {
           "url": ("https://example.com/flood-cuttack"
                "?utm_source=facebook"
            ),
            "article_disaster": "flooding",

            "article_location": "Cuttack, Odisha",

            "event_description": (
                "Flooding occurred in several areas "
                "of Cuttack after heavy rainfall."
            ),

            "event_date": None,

            "evidence_type": "actual_event"


        }
    },
    {
        "source": "News Source A",
        "title": "Flooding in Cuttack",

        "url": (
            "https://example.com/flood-cuttack"
            "?utm_source=facebook"
        ),

        "ai_analysis": {
            "article_disaster": "flooding",
            "article_location": "Cuttack, Odisha",
            "event_description": "Flooding occurred in Cuttack after heavy rainfall.",
            "event_date": None,
            "evidence_type": "actual_event"
        }
    },

    {
        "source": "News Source A",
        "title": "Flooding in Cuttack",

        "url": (
            "https://www.example.com/flood-cuttack"
        ),

        "ai_analysis": {
            "article_disaster": "flooding",
            "article_location": "Cuttack, Odisha",
            "event_description": "Flooding occurred in Cuttack after heavy rainfall.",
            "event_date": None,
            "evidence_type": "actual_event"
        }
    },

    {
        "source": "News Source C",

        "title": "Flooding reported in Kerala",

        "ai_analysis": {

            "article_disaster": "flooding",

            "article_location": "Kerala",

            "event_description": (
                "Flooding occurred in several districts of Kerala."
            ),

            "event_date": None,

            "evidence_type": "actual_event"

        }
    },

    {
        "source": "News Source D",

        "title": "Flood prevention project in Cuttack",

        "ai_analysis": {

            "article_disaster": "flooding",

            "article_location": "Cuttack, Odisha",

            "event_description": (
                "A drainage infrastructure project "
                "was announced to prevent flooding."
            ),

            "event_date": None,

            "evidence_type": "background"

        }
    },

    {
        "source": "News Source E",

        "title": "Earlier flood report corrected",

        "ai_analysis": {

            "article_disaster": "flooding",

            "article_location": "Cuttack, Odisha",

            "event_description": (
                "Officials corrected an earlier flooding report."
            ),

            "event_date": None,

            "evidence_type": "correction"

        }
    }

]


# ==========================================
# 3. RUN BATCH MATCHING
# ==========================================

result = match_report_with_articles(
    report,
    articles
)


# ==========================================
# 4. DISPLAY RESULTS
# ==========================================

print("\nBATCH MATCHING SUMMARY:\n")

print(
    json.dumps(
        result,
        indent=4,
        default=str
    )
)