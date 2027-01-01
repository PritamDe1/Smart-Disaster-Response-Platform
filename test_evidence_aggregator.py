
from app.matching.evidence_aggregator import aggregate_evidence


test_data = {
    "report_id": "INC001",

    "news_evidence": {
        "status": "completed",
        "articles_analyzed": 5,
        "matching_result": {
            "article_matches": [
                {
                    "assessment": "candidate_support",
                    "duplicate_status": "unique",
                    "evidence_source": "Publisher A"
                },
                {
                    "assessment": "candidate_support",
                    "duplicate_status": "unique",
                    "evidence_source": "Publisher B"
                },
                {
                    "assessment": "candidate_support",
                    "duplicate_status": "confirmed_duplicate",
                    "evidence_source": "Publisher C"
                }
            ]
        }
    },

    "weather_evidence": {
        "status": "completed",
        "matching_result": {
            "overall_assessment": "requires_review"
        }
    }
}


result = aggregate_evidence(test_data)

import pprint
pprint.pp(result)
