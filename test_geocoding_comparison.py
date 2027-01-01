from app.services.geocoding_services import geocode_location


locations = [
    "Cuttack, Odisha, India",
    "Cuttack",
    "Kerala, India"
]


for location in locations:

    print("\n" + "=" * 60)
    print("SEARCH:", location)

    result = geocode_location(
        location,
        country_code="in"
    )

    if result is None:

        print("Location not found.")
        continue

    print("DISPLAY NAME:")
    print(result["display_name"])

    print("\nCOORDINATES:")
    print(
        result["latitude"],
        result["longitude"]
    )

    print("\nADDRESS DETAILS:")
    for key, value in result["address"].items():
        print(f"{key}: {value}")

    print("\nBOUNDING BOX:")
    print(result["bounding_box"])