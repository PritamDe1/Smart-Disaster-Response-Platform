
import os
from pathlib import Path
from datetime import datetime, timezone

import httpx
from dotenv import load_dotenv


# Find the project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Load API key from .env
load_dotenv(PROJECT_ROOT / ".env")

API_KEY = os.getenv("OPEN_WEATHER_API_KEY")

BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


def get_current_weather(latitude: float, longitude: float):

    if not API_KEY:
        raise RuntimeError("OpenWeather API key not found.")

    params = {
        "lat": latitude,
        "lon": longitude,
        "appid": API_KEY,
        "units": "metric"
    }

    try:
        response = httpx.get(
            BASE_URL,
            params=params,
            timeout=15.0
        )

        response.raise_for_status()

        data = response.json()

        # Extract rainfall information
        rain_data = data.get("rain", {})

        rainfall_1h = rain_data.get("1h")
        rainfall_3h = rain_data.get("3h")

        # Convert observation timestamp into UTC
        observation_time = datetime.fromtimestamp(
            data["dt"],
            tz=timezone.utc
        ).isoformat()

        # Prepare structured weather information
        weather_evidence = {
            "source": "OpenWeather",
            "location": data.get("name") or "Unknown location",

            "coordinates": {
                "latitude": data["coord"]["lat"],
                "longitude": data["coord"]["lon"]
            },

            "temperature_celsius": data["main"]["temp"],
            "humidity_percent": data["main"]["humidity"],

            "rainfall_mm": {
                "last_1_hour": rainfall_1h,
                "last_3_hours": rainfall_3h
            },

            "wind_speed_mps": data.get("wind", {}).get("speed"),

            "weather_condition": data["weather"][0]["main"],
            "weather_description": data["weather"][0]["description"],

            "observation_time_utc": observation_time
        }

        return weather_evidence

    except httpx.HTTPStatusError as error:
        raise RuntimeError(
            f"OpenWeather API error: {error.response.status_code}"
        ) from error

    except httpx.RequestError as error:
        raise RuntimeError(
            f"Could not connect to OpenWeather: {error}"
        ) from error
