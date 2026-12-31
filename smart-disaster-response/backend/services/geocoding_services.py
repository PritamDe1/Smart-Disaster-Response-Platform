import time
from threading import Lock
from typing import Optional

import httpx


# Nominatim API endpoint
BASE_URL = "https://nominatim.openstreetmap.org/search"

# Identify our academic application
HEADERS = {
    "User-Agent": "DisasterCorroborationMCAProject/1.0"
}

# Simple cache to avoid repeated API calls
GEOCODING_CACHE = {}

# Ensure requests are rate-limited
REQUEST_LOCK = Lock()
LAST_REQUEST_TIME = 0.0

def extract_administrative_area(address):

    if not isinstance(address, dict):
        address = {}

    def first_available(*values):

        for value in values:

            if isinstance(value, str) and value.strip():
                return value.strip()

        return None

    return {

        "locality": first_available(
            address.get("city"),
            address.get("town"),
            address.get("village"),
            address.get("municipality"),
            address.get("hamlet")
        ),

        "neighbourhood": first_available(
            address.get("neighbourhood"),
            address.get("suburb"),
            address.get("quarter")
        ),

        "district": first_available(
            address.get("state_district"),
            address.get("district"),
            address.get("county")
        ),

        "state": address.get("state"),

        "country": address.get("country"),

        "country_code": address.get("country_code")

    }
def geocode_location(
    location: str,
    country_code: Optional[str] = None
) -> Optional[dict]:

    global LAST_REQUEST_TIME

    if not location or not location.strip():
        raise ValueError("Location cannot be empty.")

    location = location.strip()

    cache_key = (
        location.casefold(),
        country_code
    )

    # Check cache first
    if cache_key in GEOCODING_CACHE:
        return GEOCODING_CACHE[cache_key]

    params = {
        "q": location,
        "format": "jsonv2",
        "addressdetails": 1,
        "limit": 1,
        "accept-language": "en"
    }

    if country_code:
        params["countrycodes"] = country_code.lower()

    # Limit requests to approximately one per second.
    with REQUEST_LOCK:

        elapsed = time.monotonic() - LAST_REQUEST_TIME

        if elapsed < 1.1:
            time.sleep(1.1 - elapsed)

        LAST_REQUEST_TIME = time.monotonic()

    try:

        response = httpx.get(
            BASE_URL,
            params=params,
            headers=HEADERS,
            timeout=20.0
        )

        response.raise_for_status()

        results = response.json()

        if not results:
            GEOCODING_CACHE[cache_key] = None
            return None

        result = results[0]
        address_details = result.get("address") or {}

        administrative_area = extract_administrative_area(
            address_details
        )
        coordinates = {

            "query": location,

            "latitude": float(result["lat"]),

            "longitude": float(result["lon"]),

            "display_name": result.get("display_name"),

            "address": address_details,

            "administrative_area": administrative_area,

            "bounding_box": result.get("boundingbox"),

            "osm_type": result.get("type"),

            "importance": result.get("importance"),

            "source": "OpenStreetMap Nominatim",

            "attribution": "© OpenStreetMap contributors"
        }

        GEOCODING_CACHE[cache_key] = coordinates

        return coordinates

    except httpx.HTTPStatusError as error:

        raise RuntimeError(
            f"Geocoding API returned HTTP "
            f"{error.response.status_code}"
        ) from error

    except httpx.RequestError as error:

        raise RuntimeError(
            "Could not connect to the geocoding service."
        ) from error

    except (KeyError, ValueError, TypeError) as error:

        raise RuntimeError(
            "Invalid geocoding response."
        ) from error

# ==================================================
# REVERSE GEOCODING
# ==================================================

REVERSE_GEOCODING_CACHE = {}


def reverse_geocode(
    latitude: float,
    longitude: float
) -> Optional[dict]:

    global LAST_REQUEST_TIME

    # Validate coordinates
    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude.")

    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude.")

    # Round coordinates for cache efficiency
    cache_key = (
        round(latitude, 5),
        round(longitude, 5)
    )

    if cache_key in REVERSE_GEOCODING_CACHE:
        return REVERSE_GEOCODING_CACHE[cache_key]

    params = {
        "lat": latitude,
        "lon": longitude,
        "format": "jsonv2",
        "addressdetails": 1,
        "accept-language": "en"
    }

    with REQUEST_LOCK:

        elapsed = time.monotonic() - LAST_REQUEST_TIME

        if elapsed < 1.1:
            time.sleep(1.1 - elapsed)

        LAST_REQUEST_TIME = time.monotonic()

    reverse_url = (
        "https://nominatim.openstreetmap.org/reverse"
    )

    try:

        response = httpx.get(
            reverse_url,
            params=params,
            headers=HEADERS,
            timeout=20.0
        )

        response.raise_for_status()

        data = response.json()

        if not data or data.get("error"):
            REVERSE_GEOCODING_CACHE[cache_key] = None
            return None
        address_details = data.get("address") or {}

        administrative_area = extract_administrative_area(
            address_details
        )
        result = {

            "input_coordinates": {
                "latitude": latitude,
                "longitude": longitude
            },

            "display_name": data.get("display_name"),

            "address": address_details,

            "administrative_area": administrative_area,

            "bounding_box": data.get("boundingbox"),

            "osm_type": data.get("type"),

            "osm_class": data.get("category"),

            "source": "OpenStreetMap Nominatim",

            "attribution": "© OpenStreetMap contributors"
        }
        REVERSE_GEOCODING_CACHE[cache_key] = result

        return result

    except httpx.HTTPStatusError as error:

        raise RuntimeError(
            f"Reverse geocoding returned HTTP "
            f"{error.response.status_code}"
        ) from error

    except httpx.RequestError as error:

        raise RuntimeError(
            "Could not connect to the reverse geocoding service."
        ) from error