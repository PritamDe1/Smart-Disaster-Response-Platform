
import sys
from pathlib import Path

# Locate the active backend
BACKEND_DIR = (
    Path(__file__).resolve().parent
    / "smart-disaster-response"
    / "backend"
)

sys.path.insert(0, str(BACKEND_DIR))

from services import weather_services

# Sample coordinates: Kolkata
latitude = 22.5726
longitude = 88.3639

try:
    weather = weather_services.get_current_weather(
        latitude, longitude
    )

    print("Weather service:", weather_services.__file__)
    print("--------------------------------------")

    print("Location:", weather["location"])
    print("Temperature:", weather["temperature_celsius"], "°C")
    print("Humidity:", weather["humidity_percent"], "%")
    print("Condition:", weather["weather_description"])
    print("Wind speed:", weather["wind_speed_mps"], "m/s")

    print(
        "Rainfall (last hour):",
        weather["rainfall_mm"]["last_1_hour"],
        "mm"
    )

    print(
        "Observation time:",
        weather["observation_time_utc"]
    )

    print("--------------------------------------")
    print("SUCCESS! Weather API test passed.")

except Exception as error:
    message = str(error)

    if weather_services.API_KEY:
        message = message.replace(
            weather_services.API_KEY, "[REDACTED]"
        )

    print("API TEST FAILED!")
    print("Error:", message)
