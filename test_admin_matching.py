from app.services.geocoding_services import geocode_location

from app.matching.matcher import compare_geocoded_locations


# Citizen's reported location
citizen_location = geocode_location(
    "Cuttack, Odisha, India",
    country_code="in"
)

# Location extracted from news
article_location = geocode_location(
    "Cuttack",
    country_code="in"
)


if citizen_location is None or article_location is None:
    raise RuntimeError("Could not geocode both locations.")


# Compare administrative locations
result = compare_geocoded_locations(
    citizen_location,
    article_location
)

print("\nADMINISTRATIVE LOCATION MATCH:")
print(result)


assert result["status"] == "exact_match"
assert result["match_level"] == "locality"

print("\nTEST PASSED!")