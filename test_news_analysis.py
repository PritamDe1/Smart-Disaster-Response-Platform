
import sys
import json
from pathlib import Path

BACKEND_DIR = (
    Path(__file__).resolve().parent
    / "smart-disaster-response"
    / "backend"
)

sys.path.insert(0, str(BACKEND_DIR))

from services import news_analysis_services

try:
    print("Service:", news_analysis_services.__file__)
    print("Retrieving and analyzing news articles...")

    result = news_analysis_services.analyze_news_search(
        query="flooding Odisha",
        page_size=2
    )

    print(json.dumps(result, indent=4))

    print("\nTotal results:", result.get("total_results"))
    print("Articles analyzed:", result.get("analyzed_count"))

    if result.get("analyzed_count", 0) > 0:
        print("\nSUCCESS! News analysis test passed.")
    else:
        print("\nWARNING: No articles were successfully analyzed.")

except Exception as error:
    print("NEWS ANALYSIS TEST FAILED!")
    print("Error type:", type(error).__name__)
