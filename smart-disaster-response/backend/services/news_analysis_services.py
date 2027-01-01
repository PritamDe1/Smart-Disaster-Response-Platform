
import httpx

from services.news_services import search_news
from services.qwen_services import analyze_news_article


def analyze_news_search(query: str, page_size: int = 5):

    news_data = search_news(query, page_size)

    articles = news_data.get("articles", [])

    analyzed_articles = []
    successful_count = 0
    failed_count = 0

    for article in articles:

        title = article.get("title") or ""
        description = article.get("description") or ""

        try:
            analysis = analyze_news_article(
                title=title,
                description=description
            )

            analyzed_articles.append({
                **article,
                "analysis_status": "completed",
                "ai_analysis": analysis
            })

            successful_count += 1

        except Exception as error:

            cause = error.__cause__

            if isinstance(cause, httpx.HTTPStatusError):
                error_message = (
                    f"Qwen API returned HTTP "
                    f"{cause.response.status_code}"
                )
            else:
                error_message = (
                    f"Article analysis failed: "
                    f"{type(error).__name__}"
                )

            analyzed_articles.append({
                **article,
                "analysis_status": "failed",
                "ai_analysis": None,
                "analysis_error": error_message
            })

            failed_count += 1

    if not articles:
        analysis_status = "no_articles"

    elif successful_count == 0:
        analysis_status = "failed"

    elif failed_count > 0:
        analysis_status = "partial"

    else:
        analysis_status = "completed"

    return {
        "query": query,
        "total_results": news_data.get("total_results", 0),
        "retrieved_count": len(articles),
        "attempted_count": len(analyzed_articles),
        "analyzed_count": successful_count,
        "failed_count": failed_count,
        "analysis_status": analysis_status,
        "articles": analyzed_articles
    }
