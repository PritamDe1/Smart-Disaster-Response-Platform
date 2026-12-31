from app.matching.similarity import (
    DISASTER_TAXONOMY,
    normalize_disaster_type,
    identify_disaster_subtype,
    classify_disaster_type,
    compare_disaster_types,
    calculate_text_similarity
)


print("TOTAL DISASTER CATEGORIES:")
print(len(DISASTER_TAXONOMY))


# Test 1: Normalization

print("\nTEST 1: NORMALIZATION")

test_terms = [
    "Flood",
    "Urban Flooding",
    "Extremely Heavy Rainfall",
    "Severe Cyclonic Storm",
    "Forest Fire",
    "Blizzard",
    "Cloudburst"
]

for term in test_terms:

    print(
        term,
        "->",
        normalize_disaster_type(term)
    )


# Test 2: Subtype recognition

print("\nTEST 2: SUBTYPE IDENTIFICATION")

print(
    classify_disaster_type("Urban Flooding")
)

print(
    classify_disaster_type("Extremely Heavy Rainfall")
)


# Test 3: Category comparison

print("\nTEST 3: CATEGORY COMPARISON")

print(
    compare_disaster_types(
        "flooding",
        "heavy rainfall"
    )
)

print(
    compare_disaster_types(
        "flooding",
        "earthquake"
    )
)


# Test 4: Unknown category

print("\nTEST 4: UNKNOWN CATEGORY")

print(
    normalize_disaster_type("Other natural disaster")
)


# Test 5: Description similarity

print("\nTEST 5: TEXT SIMILARITY")

citizen_description = (
    "Heavy rainfall has caused water "
    "to enter residential areas."
)

news_description = (
    "Flooding occurred in several residential "
    "areas following heavy rainfall."
)

print(
    calculate_text_similarity(
        citizen_description,
        news_description
    )
)