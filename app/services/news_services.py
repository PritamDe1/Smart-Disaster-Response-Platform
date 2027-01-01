
import os
from pathlib import Path

import httpx
from dotenv import load_dotenv


# Locate the project root
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Load environment variables
load_dotenv(PROJECT_ROOT / ".env")

# Read NewsAPI key
API_KEY = os.getenv("NEWS_API_KEY")

# NewsAPI Everything endpoint
BASE_URL = "https://newsapi.org/v2/everything"


def search_news(query: str, page_size: int = 10):

    if not API_KEY:
        raise RuntimeError("NewsAPI key not found.")

    if not query.strip():
        raise ValueError("Search query cannot be empty.")

    if not 1 <= page_size <= 100:
        raise ValueError("Page size must be between 1 and 100.")

    headers = {
        "X-Api-Key": API_KEY
    }

    params = {
        "q": query,
        "searchIn": "title,description",
        "language": "en",
        "sortBy": "relevancy",
        "pageSize": page_size
    }

    try:
        response = httpx.get(
            BASE_URL,
            headers=headers,
            params=params,
            timeout=15.0
        )

        response.raise_for_status()

        data = response.json()

        if data.get("status") != "ok":
            raise RuntimeError(
                f"NewsAPI error: {data.get('message', 'Unknown error')}"
            )

        articles = []

        for article in data.get("articles", []):

            articles.append({
                "source": article.get("source", {}).get("name"),
                "author": article.get("author"),
                "title": article.get("title"),
                "description": article.get("description"),
                "url": article.get("url"),
                "published_at": article.get("publishedAt")
            })

        return {
            "query": query,
            "total_results": data.get("totalResults", 0),
            "articles": articles
        }

    except httpx.HTTPStatusError as error:
        raise RuntimeError(
            f"NewsAPI HTTP error: {error.response.status_code}"
        ) from error

    except httpx.RequestError as error:
        raise RuntimeError(
            f"Could not connect to NewsAPI: {error}"
        ) from error
