
from app.matching.weather_matching import match_weather_with_report


# Base report
report = {
    "report_id": "INC002",
    "disaster_type": "flooding",
    "latitude": 20.4625,
    "longitude": 85.8828,
    "incident_time": "2026-11-24T10:00:00+00:00"
}

# Base weather observation
weather = {
    "source": "OpenWeather",
    "coordinates": {
        "latitude": 20.4686,
        "longitude": 85.8792
    },
    "observation_time_utc": "2026-11-24T11:00:00+00:00",
    "rainfall_mm": {
        "last_1_hour": 18.5,
        "last_3_hours": 42.0
    },
    "wind_speed_mps": 8.2,
    "temperature_celsius": 29.5
}


# TEST 1: Weather observation too far away
weather_far = weather.copy()
weather_far["coordinates"] = {
    "latitude": 22.5726,
    "longitude": 88.3639
}

print("\nTEST 1: DISTANT WEATHER OBSERVATION")
print(match_weather_with_report(report, weather_far))


# TEST 2: Weather observation too old
weather_old = weather.copy()
weather_old["observation_time_utc"] = "2026-11-24T04:00:00+00:00"

print("\nTEST 2: OLD WEATHER OBSERVATION")
print(match_weather_with_report(report, weather_old))


# TEST 3: Missing rainfall information
weather_missing = weather.copy()
weather_missing["rainfall_mm"] = {
    "last_1_hour": None,
    "last_3_hours": None
}

print("\nTEST 3: MISSING RAINFALL INFORMATION")
print(match_weather_with_report(report, weather_missing))
