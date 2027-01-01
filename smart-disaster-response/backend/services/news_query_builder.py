from matching.similarity import (
    DISASTER_TAXONOMY,
    clean_term,
    normalize_disaster_type,
)

MAX_QUERY_LENGTH = 500

# Search-only expansions.
# These do not change the disaster matching rules.
SEARCH_ONLY_TERMS = {
    "flooding": ["inundation"],
    "landslide": ["slope failure"],
    "drought": ["water scarcity"],
    "avalanche": ["snow slide"],
    "hurricane": ["tropical cyclone"],
    "typhoon": ["tropical cyclone"],
}


# =====================================================
# 1. CLEAN AND DEDUPLICATE SEARCH TERMS
# =====================================================

def safe_phrase(value):

    if not isinstance(value, str):
        return ""

    value = value.replace('"', " ").replace("\\", " ")

    return " ".join(value.split())


def unique_terms(values):

    result = []
    seen = set()

    for value in values:

        phrase = safe_phrase(value)
        key = clean_term(phrase)

        if key and key not in seen:

            result.append(phrase)
            seen.add(key)

    return result


# =====================================================
# 2. GET DISASTER TERMS FROM SHARED TAXONOMY
# =====================================================

def get_disaster_search_terms(disaster_type):

    raw = safe_phrase(disaster_type)

    if not clean_term(raw):
        raise ValueError("Disaster type cannot be empty.")

    canonical = normalize_disaster_type(raw)

    return unique_terms([
        raw,
        canonical,
        *DISASTER_TAXONOMY.get(canonical, []),
        *SEARCH_ONLY_TERMS.get(
            canonical or clean_term(raw), []
        )
    ])


# =====================================================
# 3. GENERATE VALID NEWSAPI QUERY
# =====================================================

def make_query(disaster_terms, location):

    location = safe_phrase(location)

    if not clean_term(location):
        raise ValueError("Location cannot be empty.")

    selected_terms = []

    for term in disaster_terms:

        trial = selected_terms + [f'"{term}"']

        query = (
            f"({' OR '.join(trial)}) "
            f'AND ("{location}")'
        )

        if len(query) <= MAX_QUERY_LENGTH:
            selected_terms = trial

    if not selected_terms:
        raise ValueError("News query exceeds maximum length.")

    return (
        f"({' OR '.join(selected_terms)}) "
        f'AND ("{location}")'
    )


# =====================================================
# 4. BUILD PROGRESSIVE GEOGRAPHICAL SEARCH PLAN
# =====================================================

def build_news_queries(
    disaster_type,
    location,
    administrative_area=None
):

    disaster_terms = get_disaster_search_terms(disaster_type)

    if not isinstance(location, str) or not location.strip():
        raise ValueError("Location cannot be empty.")

    location_parts = unique_terms(location.split(","))

    if not location_parts:
        raise ValueError("No valid location found.")

    area = administrative_area or {}

    # Identify country-level values dynamically
    country_keys = {
        clean_term(area.get("country")),
        clean_term(area.get("country_code"))
    }

    # Search from the reported location towards broader areas
    candidates = [
        ("reported_location", location_parts[0]),
        ("locality", area.get("locality")),
        ("district", area.get("district")),
        ("state", area.get("state")),
    ]

    queries = []
    seen_places = set()

    for scope, value in candidates:

        place = safe_phrase(value)
        key = clean_term(place)

        # Ignore missing, duplicate and country-level locations
        if (
            not key
            or key in seen_places
            or key in country_keys
        ):
            continue

        queries.append({
            "scope": scope,
            "location": place,
            "query": make_query(disaster_terms, place)
        })

        seen_places.add(key)

    if not queries:
        raise ValueError(
            "A more specific incident location is required."
        )

    return queries


# =====================================================
# 5. BACKWARD COMPATIBILITY
# =====================================================

def build_news_query(
    disaster_type,
    location,
    include_region=False,
    administrative_area=None
):

    queries = build_news_queries(
        disaster_type,
        location,
        administrative_area
    )

    if include_region:
        return queries[-1]["query"]

    return queries[0]["query"]