
# ==================================================
# NEWS QUERY BUILDER
# ==================================================

# Common natural-disaster terms and their synonyms.
# Unknown disaster types will use the original term.

DISASTER_SYNONYMS = {

    "flood": [
        "flood",
        "flooding",
        "inundation"
    ],

    "flooding": [
        "flood",
        "flooding",
        "inundation"
    ],

    "cyclone": [
        "cyclone",
        "tropical storm"
    ],

    "hurricane": [
        "hurricane",
        "tropical cyclone"
    ],

    "typhoon": [
        "typhoon",
        "tropical cyclone"
    ],

    "landslide": [
        "landslide",
        "mudslide",
        "slope failure"
    ],

    "earthquake": [
        "earthquake",
        "seismic activity"
    ],

    "wildfire": [
        "wildfire",
        "forest fire",
        "bushfire"
    ],

    "drought": [
        "drought",
        "water scarcity"
    ],

    "tsunami": [
        "tsunami"
    ],

    "volcanic eruption": [
        "volcanic eruption",
        "volcano eruption"
    ],

    "tornado": [
        "tornado",
        "twister"
    ],

    "avalanche": [
        "avalanche",
        "snow slide"
    ],

    "heatwave": [
        "heatwave",
        "extreme heat"
    ],

    "cold wave": [
        "cold wave",
        "extreme cold"
    ],

    "cloudburst": [
        "cloudburst",
        "extremely heavy rainfall"
    ],

    "hailstorm": [
        "hailstorm",
        "hail storm"
    ],

    "lightning": [
        "lightning strike",
        "lightning"
    ],

    "storm surge": [
        "storm surge",
        "coastal flooding"
    ]
}


def build_news_query(disaster_type: str, location: str) -> str:

    if not disaster_type or not disaster_type.strip():
        raise ValueError("Disaster type cannot be empty.")

    if not location or not location.strip():
        raise ValueError("Location cannot be empty.")

    # Normalize the disaster type
    disaster = disaster_type.strip().lower()

    # Find synonyms or use the original disaster type
    disaster_terms = DISASTER_SYNONYMS.get(
        disaster,
        [disaster]
    )

    # Remove duplicate terms while preserving order
    disaster_terms = list(dict.fromkeys(disaster_terms))

    # Build disaster search group
    disaster_query = " OR ".join(
        f'"{term}"' for term in disaster_terms
    )

    # Extract city, state, etc. from the location
    location_terms = [
        part.strip()
        for part in location.split(",")
        if part.strip()
    ]

    # Build location search group
    location_query = " OR ".join(
        f'"{term}"' for term in location_terms
    )

    # Combine disaster and location groups
    return f"({disaster_query}) AND ({location_query})"
