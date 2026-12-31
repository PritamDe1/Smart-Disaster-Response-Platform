
import sys
import json
from pathlib import Path

BACKEND_DIR = (
    Path(__file__).resolve().parent
    / "smart-disaster-response"
    / "backend"
)

sys.path.insert(0, str(BACKEND_DIR))

from services import qwen_services

try:
    print("Qwen service:", qwen_services.__file__)
    print("Connecting to Qwen model...")

    result = qwen_services.analyze_news_article(
        title="Heavy rainfall causes flooding in Cuttack",
        description=(
            "Several areas of Cuttack, Odisha experienced "
            "flooding after heavy rainfall."
        )
    )

    print("\nQWEN ANALYSIS:")
    print(json.dumps(result, indent=4))
    print("\nSUCCESS! Qwen API test passed.")

except Exception as error:
    message = str(error)

    for secret in [
        qwen_services.QWEN_API_TOKEN,
        qwen_services.QWEN_API_URL
    ]:
        if secret:
            message = message.replace(secret, "[REDACTED]")

    print("QWEN API TEST FAILED!")
    print("Error:", message)
