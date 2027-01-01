from app.services.news_services import search_news
from app.services.qwen_services import analyze_news_article


def analyze_news_search(query: str, page_size: int = 5):

    # Step 1: Retrieve articles from NewsAPI
    news_data = search_news(query, page_size)

    articles = news_data.get("articles", [])

    analyzed_articles = []

    # Step 2: Send each article to Qwen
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
                "ai_analysis": analysis
            })

        except Exception as error:

            analyzed_articles.append({
                **article,
                "ai_analysis": None,
                "analysis_error": str(error)
            })

    # Step 3: Return combined results
    return {
        "query": query,
        "total_results": news_data.get("total_results", 0),
        "analyzed_count": len(analyzed_articles),
        "articles": analyzed_articles
    }