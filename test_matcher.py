from app.models.report import CitizenReport

from app.matching.matcher import (
    match_report_with_article,
    compare_locations,
    compare_publication_dates
)


# ==========================================
# 1. CREATE CITIZEN REPORT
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
# 2. TEST ARTICLES
# ==========================================

test_cases = [

    {
        "name": "Direct flooding report",

        "article": {
            "source": "Example News",
            "title": "Flooding in Cuttack",

            "ai_analysis": {
                "article_disaster": "flooding",
                "article_location": "Cuttack, Odisha",
                "event_description": (
                    "Flooding occurred in Cuttack "
                    "after heavy rainfall."
                ),
                "event_date": None,
                "evidence_type": "actual_event"
            }
        },

        "expected": "candidate_support"
    },

    {
        "name": "Rainfall warning for Cuttack",

        "article": {
            "source": "Example News",
            "title": "Rainfall warning for Cuttack",

            "ai_analysis": {
                "article_disaster": "heavy rainfall",
                "article_location": "Cuttack, Odisha",
                "event_description": "Heavy rainfall warning issued.",
                "event_date": None,
                "evidence_type": "warning"
            }
        },

        "expected": "context_only"
    },

    {
        "name": "Flooding in Kerala",

        "article": {
            "source": "Example News",
            "title": "Flooding reported in Kerala",

            "ai_analysis": {
                "article_disaster": "flooding",
                "article_location": "Kerala",
                "event_description": "Flooding occurred in Kerala.",
                "event_date": None,
                "evidence_type": "actual_event"
            }
        },

        "expected": "not_relevant"
    },

    {
        "name": "Correction of earlier flood report",

        "article": {
            "source": "Example News",
            "title": "Earlier flood report corrected",

            "ai_analysis": {
                "article_disaster": "flooding",
                "article_location": "Cuttack, Odisha",
                "event_description": "Officials corrected an earlier flood report.",
                "event_date": None,
                "evidence_type": "correction"
            }
        },

        "expected": "requires_review"
    }

]


# ==========================================
# 3. RUN MATCHING TESTS
# ==========================================

print("\nMATCHING ENGINE TESTS")

for test in test_cases:

    result = match_report_with_article(
        report,
        test["article"]
    )

    actual = result["assessment"]
    print(
        "Lexical similarity:",
        result.get("description_similarity")
    )

    print(
        "Semantic similarity:",
        result.get("semantic_similarity")
    )
    print("\n" + "=" * 55)
    print("TEST:", test["name"])
    print("EXPECTED:", test["expected"])
    print("ACTUAL:", actual)

    print(
        "RESULT:",
        "PASS" if actual == test["expected"] else "FAIL"
    )
print("\nGEOGRAPHICAL EDGE CASE TESTS")

edge_cases = [

    ("New Delhi", "New York", "different"),

    ("Cuttack, Odisha", "Cuttack", "partial_match"),

    ("Cuttack, Odisha", "Cuttack, Odisha", "exact_match"),

    ("Cuttack, Odisha", "Kerala", "different"),

    ("Cuttack, Odisha", None, "unknown"),

]

for report_location, evidence_location, expected in edge_cases:

    result = compare_locations(
        report_location,
        evidence_location
    )

    actual = result["status"]

    print(
        f"{report_location} vs {evidence_location}: "
        f"{actual} | "
        f"{'PASS' if actual == expected else 'FAIL'}"
    )

# ==========================================
# 4. LOCATION TESTS
# ==========================================

print("\n\nLOCATION MATCHING TESTS")

location_tests = [
    ("Cuttack, Odisha", "Cuttack, Odisha", "exact_match"),
    ("Cuttack, Odisha", "Cuttack", "partial_match"),
    ("Cuttack, Odisha", "Kerala", "different"),
    ("Cuttack, Odisha", None, "unknown")
]

for report_location, evidence_location, expected in location_tests:

    result = compare_locations(
        report_location,
        evidence_location
    )

    actual = result["status"]

    print(
        report_location,
        "vs",
        evidence_location,
        "->",
        actual,
        "|",
        "PASS" if actual == expected else "FAIL"
    )


# ==========================================
# 5. PUBLICATION DATE TESTS
# ==========================================

print("\n\nPUBLICATION DATE TESTS")

report_time = "2026-11-24T10:30:00"

date_tests = [
    ("2026-11-24T18:00:00Z", "same_day"),
    ("2026-11-22T19:15:00Z", "published_before_report"),
    ("2026-11-26T12:00:00Z", "published_after_report")
]

for published_at, expected in date_tests:

    result = compare_publication_dates(
        report_time,
        published_at
    )

    actual = result["status"]

    print(
        published_at,
        "->",
        actual,
        "|",
        "PASS" if actual == expected else "FAIL"
    )

    print("\nGEOGRAPHICAL EDGE CASE")

    result = compare_locations(
        "New Delhi",
        "New York"
    )

    print(result)