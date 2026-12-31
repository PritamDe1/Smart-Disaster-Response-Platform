import json

from app.matching.deduplication import (
    detect_duplicate_articles
)


articles = [

    {
        "source": "News Source A",

        "title": "Flooding reported in Cuttack",

        "url": (
            "https://example.com/flood-cuttack"
            "?utm_source=facebook"
        )
    },

    {
        "source": "News Source A",

        "title": "Flooding reported in Cuttack",

        "url": (
            "https://www.example.com/flood-cuttack"
        )
    },

    {
        "source": "News Source B",

        "title": "Flooding reported in Cuttack",

        "url": (
            "https://another-example.com/flood-cuttack"
        )
    },

    {
        "source": "News Source C",

        "title": "Heavy rainfall warning issued for Odisha",

        "url": (
            "https://third-example.com/odisha-warning"
        )
    }

]


result = detect_duplicate_articles(articles)


print("\nDUPLICATE DETECTION RESULT:\n")

print(
    json.dumps(
        result,
        indent=4
    )
)