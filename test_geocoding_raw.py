import httpx

from app.services.geocoding_services import (
    BASE_URL,
    HEADERS
)


params = {
    "q": "Cuttack, Odisha, India",
    "format": "jsonv2",
    "addressdetails": 1,
    "limit": 1,
    "accept-language": "en",
    "countrycodes": "in"
}


response = httpx.get(
    BASE_URL,
    params=params,
    headers=HEADERS,
    timeout=20.0
)

response.raise_for_status()

data = response.json()

if data:

    result = data[0]

    print("API RESPONSE KEYS:")
    print(list(result.keys()))

    print("\nDISPLAY NAME:")
    print(result.get("display_name"))

    print("\nRAW ADDRESS DETAILS:")
    print(result.get("address"))

else:

    print("No results returned.")