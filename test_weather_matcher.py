
from app.matching.weather_matching import compare_weather_relevance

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
    "observation_time_utc": "2026-11-24T11:00:00+00:00"
}

result = compare_weather_relevance(report, weather)

print("\nWEATHER RELEVANCE RESULT:")
print(result)
