import json

from app.services.geocoding_services import (
    geocode_location,
    reverse_geocode
)


# First obtain coordinates for Cuttack
place = geocode_location(
    "Cuttack, Odisha, India"
)

if place is None:

    print("Could not find Cuttack.")

else:

    latitude = place["latitude"]
    longitude = place["longitude"]

    print("FORWARD GEOCODING:")
    print(latitude, longitude)

    # Convert those coordinates back into an address
    result = reverse_geocode(
        latitude,
        longitude
    )

    print("\nREVERSE GEOCODING:")

    print(
        json.dumps(
            result,
            indent=4
        )
    )