
from app.matching.weather_matching import assess_weather_conditions

weather = {
    "rainfall_mm": {
        "last_1_hour": 18.5,
        "last_3_hours": 42.0
    },
    "wind_speed_mps": 8.2,
    "temperature_celsius": 29.5
}

result = assess_weather_conditions(
    disaster_type="flooding",
    weather=weather
)

print("\nWEATHER CONDITION ASSESSMENT:")
print(result)
