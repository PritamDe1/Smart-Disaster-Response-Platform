
import sys
import json
from pathlib import Path

BACKEND_DIR = (
    Path(__file__).resolve().parent
    / "smart-disaster-response"
    / "backend"
)

sys.path.insert(0, str(BACKEND_DIR))

from services import geocoding_services

try:
    result = geocoding_services.geocode_location(
        "Cuttack, Odisha, India"
    )

    print("Geocoding service:", geocoding_services.__file__)
    print("\nGEOCODING RESULT:\n")

    if result:
        print(json.dumps(result, indent=4))
        print("\nSUCCESS! Geocoding test passed.")

    else:
        print("FAILED: Location could not be found.")

except Exception as error:
    print("GEOCODING TEST FAILED!")
    print("Error type:", type(error).__name__)
