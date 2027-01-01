import os
from pathlib import Path

import httpx
from dotenv import load_dotenv


# Load environment variables
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env")

QWEN_API_URL = os.getenv("QWEN_API_URL")
QWEN_API_TOKEN = os.getenv("QWEN_API_TOKEN")


def analyze_news_article(title: str, description: str) -> dict:

    # Check article content
    if not title.strip() and not description.strip():
        raise ValueError("Article title and description cannot both be empty.")

    # Check configuration
    if not QWEN_API_URL:
        raise RuntimeError("QWEN_API_URL not found in .env")

    if not QWEN_API_TOKEN:
        raise RuntimeError("QWEN_API_TOKEN not found in .env")

    # Prepare article data
    payload = {
        "title": title,
        "description": description
    }

    # Authentication headers
    headers = {
        "X-API-Token": QWEN_API_TOKEN,
        "ngrok-skip-browser-warning": "true"
    }

    try:

        response = httpx.post(
            f"{QWEN_API_URL.rstrip('/')}/analyze",
            json=payload,
            headers=headers,
            timeout=180.0
        )

        response.raise_for_status()

        result = response.json()

        if not isinstance(result, dict):
            raise RuntimeError("Qwen API returned an invalid response.")

        return result

    except httpx.TimeoutException as error:

        raise RuntimeError(
            "Qwen analysis timed out. Check whether Colab is still running."
        ) from error

    except httpx.HTTPStatusError as error:

        raise RuntimeError(
            f"Qwen API returned HTTP {error.response.status_code}: "
            f"{error.response.text[:500]}"
        ) from error

    except httpx.RequestError as error:

        raise RuntimeError(
            "Could not connect to Qwen API. Check the ngrok URL "
            "and Colab server."
        ) from error