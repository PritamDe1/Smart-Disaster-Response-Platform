
from app.matching.weather_matching import match_weather_with_report

report = {
    "report_id": "INC001",
    "disaster_type": "flooding",
    "latitude": 20.4625,
    "longitude": 85.8828,
    "incident_time": "2026-11-24T10:00:00+00:00"
}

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

result = match_weather_with_report(report, weather)

print("\nCOMPLETE WEATHER MATCHING RESULT:")
print(result)
