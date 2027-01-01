
import sys
from pathlib import Path

# Locate the active backend
BACKEND_DIR = (
    Path(__file__).resolve().parent
    / "smart-disaster-response"
    / "backend"
)

sys.path.insert(0, str(BACKEND_DIR))

from services import news_services

try:
    results = news_services.search_news(
        "cyclone Odisha",
        page_size=5
    )

    print("News service:", news_services.__file__)
    print("--------------------------------------")
    print("Total articles found:", results["total_results"])

    for article in results["articles"]:
        print("\n-----------------------------")
        print("Source:", article.get("source"))
        print("Title:", article.get("title"))
        print("Description:", article.get("description"))
        print("Published:", article.get("published_at"))
        print("URL:", article.get("url"))

    print("\nSUCCESS! News API test passed.")

except Exception as error:
    print("NEWS API TEST FAILED!")
    print("Error type:", type(error).__name__)
    print("Check the news service configuration.")
