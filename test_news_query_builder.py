
from app.services.news_query_builder import build_news_query

test_cases = [
    ("flooding", "Cuttack, Odisha"),
    ("landslide", "Darjeeling, West Bengal"),
    ("cyclone", "Odisha"),
    ("earthquake", "Sikkim"),
    ("wildfire", "Uttarakhand"),
    ("some unknown disaster", "India")
]

for disaster, location in test_cases:

    query = build_news_query(disaster, location)

    print("\nDisaster:", disaster)
    print("Generated query:", query)
