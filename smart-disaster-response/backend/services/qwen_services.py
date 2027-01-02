import os
from pathlib import Path

import httpx
from dotenv import load_dotenv


# =====================================================
# 1. CONFIGURATION
# =====================================================

BACKEND_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BACKEND_DIR / ".env")

QWEN_API_URL = os.getenv("QWEN_API_URL")
QWEN_API_TOKEN = os.getenv("QWEN_API_TOKEN")


# =====================================================
# 2. CUSTOM ERROR TYPES
# =====================================================

class QwenServiceUnavailable(RuntimeError):
    """Qwen service is unavailable."""


class QwenArticleError(RuntimeError):
    """An individual article request was rejected."""


# =====================================================
# 3. CENTRALIZED QWEN REQUEST HANDLER
# =====================================================

def request_qwen(
    endpoint,
    payload=None,
    timeout=15.0
):

    if not QWEN_API_URL or not QWEN_API_TOKEN:

        raise QwenServiceUnavailable(
            "Qwen API URL or token is not configured."
        )

    url = f"{QWEN_API_URL.rstrip('/')}/{endpoint}"

    headers = {
        "X-API-Token": QWEN_API_TOKEN,
        "ngrok-skip-browser-warning": "true"
    }

    try:

        if payload is None:

            response = httpx.get(
                url,
                headers=headers,
                timeout=timeout
            )

        else:

            response = httpx.post(
                url,
                json=payload,
                headers=headers,
                timeout=timeout
            )

    except httpx.TimeoutException as error:

        raise QwenServiceUnavailable(
            f"Qwen {endpoint} request timed out."
        ) from error

    except (httpx.RequestError, httpx.InvalidURL) as error:

        raise QwenServiceUnavailable(
            f"Could not connect to Qwen {endpoint} endpoint."
        ) from error

    if not response.is_success:

        message = (
            f"Qwen API returned HTTP {response.status_code} "
            f"during {endpoint}."
        )

        if (
            endpoint == "analyze"
            and response.status_code in {400, 413, 422}
        ):

            raise QwenArticleError(message)

        raise QwenServiceUnavailable(message)

    try:

        result = response.json()

    except ValueError as error:

        raise QwenServiceUnavailable(
            f"Qwen {endpoint} returned invalid JSON."
        ) from error

    if not isinstance(result, dict):

        raise QwenServiceUnavailable(
            f"Qwen {endpoint} returned an invalid response."
        )

    return result


# =====================================================
# 4. QWEN HEALTH CHECK
# =====================================================

def check_qwen_health():

    result = request_qwen(
        "health",
        timeout=10.0
    )

    if result.get("status") != "online":

        raise QwenServiceUnavailable(
            "Qwen health endpoint did not report online status."
        )

    return result


# =====================================================
# 5. ARTICLE ANALYSIS
# =====================================================


def analyze_news_article(
    title: str,
    description: str,
    *,
    published_at=None,
    target_disaster=None,
    reported_location=None
) -> dict:

    if not title.strip() and not description.strip():

        raise QwenArticleError(
            "Article title and description cannot both be empty."
        )

    return request_qwen(
        "analyze",
        payload={
            "title": title,
            "description": description,
            "published_at": (
                str(published_at) if published_at else None
            ),
            "target_disaster": target_disaster,
            "reported_location": reported_location
        },
        timeout=180.0
    )
