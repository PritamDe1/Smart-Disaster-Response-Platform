import re
import unicodedata
from functools import lru_cache

from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim

# ==================================================
# 1. CANONICAL DISASTER TAXONOMY
# ==================================================

DISASTER_TAXONOMY = {

    "flooding": [
        "flood",
        "floods",
        "flash flood",
        "flash flooding",
        "urban flood",
        "urban flooding",
        "river flood",
        "river flooding",
        "riverine flood",
        "coastal flood",
        "coastal flooding",
        "glacial lake outburst flood",
        "glof",
        "storm surge",
        "glacial lake outburst flood",
        "glacial lake outburst flooding",
        "glof",
        "glofs"
    ],

    "cyclone": [
        "cyclonic storm",
        "tropical cyclone",
        "tropical storm",
        "severe cyclonic storm",
        "very severe cyclonic storm",
        "extremely severe cyclonic storm"
    ],

    "heavy rainfall": [
        "heavy rain",
        "very heavy rainfall",
        "extremely heavy rainfall",
        "torrential rain",
        "torrential rainfall",
        "intense rainfall",
        "excessive rainfall"
    ],

    "cloudburst": [
        "cloud burst",
        "cloudbursts"
    ],

    "thunderstorm": [
        "thunderstorms",
        "severe thunderstorm"
    ],

    "lightning": [
        "lightning strike",
        "lightning strikes"
    ],

    "hailstorm": [
        "hail storm",
        "hailstorms",
        "hailstones"
    ],

    "tornado": [
        "tornadoes",
        "twister",
        "twisters"
    ],

    "windstorm": [
        "wind storm",
        "severe windstorm",
        "strong windstorm",
        "strong winds",
        "high winds",
        "gale"
    ],

    "earthquake": [
        "earthquakes",
        "seismic event",
        "seismic activity"
    ],

    "landslide": [
        "landslides",
        "landslip",
        "landslips",
        "mudslide",
        "mudslides",
        "rockslide",
        "rockslides",
        "debris flow"
    ],

    "tsunami": [
        "tsunamis",
        "tidal wave"
    ],

    "avalanche": [
        "avalanches",
        "snow avalanche",
        "snowslide"
    ],

    "drought": [
        "droughts",
        "agricultural drought",
        "meteorological drought"
    ],

    "heatwave": [
        "heat wave",
        "heatwaves",
        "severe heatwave",
        "extreme heat"
    ],

    "cold wave": [
        "coldwave",
        "severe cold wave"
    ],

    "wildfire": [
        "wildfires",
        "forest fire",
        "forest fires",
        "bushfire",
        "bushfires",
        "vegetation fire",
        "grass fire"
    ],

    "snowstorm": [
        "snow storm",
        "blizzard",
        "blizzards",
        "severe snowfall"
    ],

    "dust storm": [
        "duststorm",
        "dust storms",
        "sandstorm",
        "sandstorms"
    ],

    "volcanic eruption": [
        "volcano eruption",
        "volcanic eruptions"
    ]
}


# ==================================================
# 2. NORMALIZE WORDS AND PHRASES
# ==================================================

def clean_term(value):

    if not isinstance(value, str):
        return ""

    value = unicodedata.normalize("NFKC", value)

    value = value.casefold().strip()

    value = value.replace("-", " ")
    value = value.replace("_", " ")

    value = re.sub(r"[^\w\s]", " ", value)

    value = " ".join(value.split())

    return value


# Create a reverse mapping:
# Alias -> Canonical disaster category

ALIAS_TO_CANONICAL = {}

for canonical, aliases in DISASTER_TAXONOMY.items():

    ALIAS_TO_CANONICAL[clean_term(canonical)] = canonical

    for alias in aliases:

        ALIAS_TO_CANONICAL[clean_term(alias)] = canonical


# ==================================================
# 3. DISASTER SUBTYPE IDENTIFICATION
# ==================================================

DISASTER_SUBTYPE_ALIASES = {

    "flash flood": "flash flooding",
    "flash flooding": "flash flooding",

    "urban flood": "urban flooding",
    "urban flooding": "urban flooding",

    "river flood": "river flooding",
    "river flooding": "river flooding",

    "coastal flood": "coastal flooding",
    "coastal flooding": "coastal flooding",

    "glacial lake outburst flood":
        "glacial lake outburst flood",

    "storm surge": "storm surge",

    "very heavy rainfall": "very heavy rainfall",
    "extremely heavy rainfall": "extremely heavy rainfall",
    "torrential rainfall": "torrential rainfall",

    "severe cyclonic storm": "severe cyclonic storm",
    "very severe cyclonic storm": "very severe cyclonic storm",
    "extremely severe cyclonic storm":
        "extremely severe cyclonic storm"
}


def normalize_disaster_type(disaster_type):

    if not disaster_type:
        return None

    cleaned = clean_term(disaster_type)

    if cleaned in {
        "",
        "null",
        "none",
        "unknown",
        "other",
        "other natural disaster"
    }:
        return None

    return ALIAS_TO_CANONICAL.get(cleaned)


def identify_disaster_subtype(disaster_type):

    if not disaster_type:
        return None

    cleaned = clean_term(disaster_type)

    return DISASTER_SUBTYPE_ALIASES.get(cleaned)


def classify_disaster_type(disaster_type):

    return {
        "raw": disaster_type,
        "canonical": normalize_disaster_type(disaster_type),
        "subtype": identify_disaster_subtype(disaster_type)
    }


# ==================================================
# 4. RELATED DISASTER CATEGORIES
# ==================================================

# These relationships indicate contextual relevance.
# They do NOT mean the two disasters are identical.

RELATED_DISASTER_PAIRS = {

    frozenset(["flooding", "heavy rainfall"]),

    frozenset(["flooding", "cloudburst"]),

    frozenset(["heavy rainfall", "cloudburst"]),

    frozenset(["cyclone", "flooding"]),

    frozenset(["cyclone", "heavy rainfall"]),

    frozenset(["cyclone", "windstorm"]),

    frozenset(["thunderstorm", "lightning"]),

    frozenset(["thunderstorm", "hailstorm"]),

    frozenset(["thunderstorm", "windstorm"])
}


def compare_disaster_types(report_disaster, evidence_disaster):

    report_type = normalize_disaster_type(report_disaster)

    evidence_type = normalize_disaster_type(evidence_disaster)

    if report_type is None or evidence_type is None:

        status = "unknown"

    elif report_type == evidence_type:

        status = "exact_match"

    elif frozenset([report_type, evidence_type]) in RELATED_DISASTER_PAIRS:

        status = "related"

    else:

        status = "different"

    return {

        "status": status,

        "report_disaster": report_type,

        "evidence_disaster": evidence_type

    }


# ==================================================
# 5. TEXT SIMILARITY
# ==================================================

STOP_WORDS = {

    "a", "an", "the", "is", "are", "was", "were",

    "has", "have", "had", "been", "being",

    "in", "on", "at", "to", "of", "for",

    "and", "or", "but", "by", "with", "from",

    "after", "before", "into", "during",

    "that", "this", "these", "those",

    "it", "its", "their", "they",

    "several", "many"
}


def tokenize_text(text):

    if not text:
        return set()

    words = re.findall(
        r"\b[a-zA-Z]+\b",
        text.lower()
    )

    return {

        word for word in words

        if word not in STOP_WORDS

    }


def calculate_text_similarity(text1, text2):

    words1 = tokenize_text(text1)

    words2 = tokenize_text(text2)

    if not words1 or not words2:

        return 0.0

    intersection = words1.intersection(words2)

    union = words1.union(words2)

    similarity = len(intersection) / len(union)

    return round(similarity, 4)

# ==================================================
# 6. SEMANTIC SIMILARITY
# ==================================================

MODEL_NAME = "intfloat/multilingual-e5-small"


@lru_cache(maxsize=1)
def get_semantic_model():

    """
    Load the multilingual embedding model only once.
    """

    return SentenceTransformer(
        MODEL_NAME,
        device="cpu"
    )


def calculate_semantic_similarity(text1, text2):

    """
    Compare two descriptions based on their meaning.

    Uses multilingual E5 sentence embeddings
    and cosine similarity.
    """

    if not isinstance(text1, str) or not isinstance(text2, str):
        raise ValueError("Both inputs must be strings.")

    if not text1.strip() or not text2.strip():
        return 0.0

    model = get_semantic_model()

    # E5 uses the query prefix for both texts
    # in symmetric semantic similarity tasks.

    sentences = [
        f"query: {text1}",
        f"query: {text2}"
    ]

    embeddings = model.encode(
        sentences,
        normalize_embeddings=True,
        convert_to_tensor=True,
        show_progress_bar=False
    )

    score = cos_sim(
        embeddings[0],
        embeddings[1]
    ).item()

    return round(float(score), 4)