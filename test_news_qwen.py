from app.services.news_query_builder import build_news_query
from app.services.news_analysis_services import analyze_news_search
import json

# Step 1: Generate the news query
query = build_news_query(
    disaster_type="flooding",
    location="Cuttack, Odisha"
)

print("Generated query:", query)

# Step 2: Search news and analyze articles using Qwen
result = analyze_news_search(
    query=query,
    page_size=5
)

print(json.dumps(result, indent=2))