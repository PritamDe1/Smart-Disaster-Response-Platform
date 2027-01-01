import os

from pathlib import Path
from datetime import datetime, timedelta, timezone
from typing import Optional

import httpx
from dotenv import load_dotenv


# =====================================================
# 1. CONFIGURATION
# =====================================================

BACKEND_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BACKEND_DIR / ".env")

API_KEY = os.getenv("NEWS_API_KEY")

BASE_URL = "https://newsapi.org/v2/everything"


# =====================================================
# 2. NEWSAPI ERROR HANDLING
# =====================================================

class NewsAPIError(RuntimeError):

    def __init__(self, status_code, error_code):

        self.status_code = status_code
        self.error_code = error_code

        super().__init__(
            f"NewsAPI HTTP {status_code}: {error_code}"
        )


# =====================================================
# 3. UTC TIMESTAMP HANDLING
# =====================================================

def to_utc(value):

    if not isinstance(value, datetime):
        raise ValueError("Timestamp must be a datetime.")

    if value.utcoffset() is None:
        raise ValueError("Timestamp must include a timezone.")

    return value.astimezone(timezone.utc)


# =====================================================
# 4. BUILD PUBLICATION SEARCH WINDOW
# =====================================================

def build_publication_window(
    incident_time,
    before_days=2,
    after_days=7,
    now=None
):

    if incident_time is None:
        return None, None

    if before_days < 0 or after_days < 0:
        raise ValueError("Search window cannot be negative.")

    incident_time = to_utc(incident_time)

    current_time = (
        to_utc(now)
        if now is not None
        else datetime.now(timezone.utc)
    )

    if incident_time > current_time:
        raise ValueError("Incident time is in the future.")

    published_from = (
        incident_time - timedelta(days=before_days)
    )

    published_to = min(
        incident_time + timedelta(days=after_days),
        current_time
    )

    return published_from, published_to


# =====================================================
# 5. RETRIEVE NEWS ARTICLES
# =====================================================

def search_news(
    query: str,
    page_size: int = 10,
    *,
    published_from: Optional[datetime] = None,
    published_to: Optional[datetime] = None
):

    if not API_KEY:
        raise RuntimeError("NewsAPI key not found.")

    if not isinstance(query, str) or not query.strip():
        raise ValueError("Search query cannot be empty.")

    if len(query) > 500:
        raise ValueError("NewsAPI query exceeds 500 characters.")

    if not 1 <= page_size <= 100:
        raise ValueError("Page size must be between 1 and 100.")

    if published_from is not None:
        published_from = to_utc(published_from)

    if published_to is not None:
        published_to = to_utc(published_to)

    if (
        published_from is not None
        and published_to is not None
        and published_from > published_to
    ):
        raise ValueError("Invalid publication date range.")

    headers = {
        "X-Api-Key": API_KEY
    }

    params = {
        "q": query,
        "language": "en",
        "sortBy": "relevancy",
        "pageSize": page_size
    }

    if published_from is not None:
        params["from"] = published_from.isoformat()

    if published_to is not None:
        params["to"] = published_to.isoformat()

    try:

        response = httpx.get(
            BASE_URL,
            headers=headers,
            params=params,
            timeout=15.0
        )

    except httpx.RequestError as error:

        raise RuntimeError(
            "Could not connect to NewsAPI."
        ) from error

    # Handle HTTP failures separately
    if not response.is_success:

        try:
            error_data = response.json()
        except ValueError:
            error_data = {}

        error_code = (
            error_data.get("code", "unknown_error")
            if isinstance(error_data, dict)
            else "unknown_error"
        )

        raise NewsAPIError(
            response.status_code,
            error_code
        )

    # Validate the provider response
    try:
        data = response.json()
    except ValueError as error:
        raise RuntimeError(
            "NewsAPI returned invalid JSON."
        ) from error

    if not isinstance(data, dict):
        raise RuntimeError("Invalid NewsAPI response.")

    if data.get("status") != "ok":

        raise NewsAPIError(
            response.status_code,
            data.get("code", "unknown_error")
        )

    raw_articles = data.get("articles")

    if not isinstance(raw_articles, list):
        raise RuntimeError("Invalid NewsAPI article list.")

    total_results = data.get("totalResults")

    if not isinstance(total_results, int) or total_results < 0:
        raise RuntimeError("Invalid NewsAPI result count.")

    # Normalize article information
    articles = []

    for article in raw_articles:

        if not isinstance(article, dict):
            continue

        source = article.get("source") or {}

        if not isinstance(source, dict):
            source = {}

        articles.append({
            "source": source.get("name"),
            "source_id": source.get("id"),
            "author": article.get("author"),
            "title": article.get("title"),
            "description": article.get("description"),
            "content": article.get("content"),
            "url": article.get("url"),
            "published_at": article.get("publishedAt")
        })

    return {
        "query": query,
        "total_results": total_results,
        "retrieved_count": len(articles),

        "published_from": (
            published_from.isoformat()
            if published_from is not None
            else None
        ),

        "published_to": (
            published_to.isoformat()
            if published_to is not None
            else None
        ),

        "articles": articles
    }