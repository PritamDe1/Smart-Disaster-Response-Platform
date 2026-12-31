
from datetime import datetime, timezone
from typing import Any, Optional

from app.matching.geography import calculate_distance
def get_value(data: Any, field: str, default: Any = None):
    if isinstance(data, dict):
        return data.get(field, default)

    return getattr(data, field, default)

def compare_weather_relevance(
    report: dict,
    weather: dict,
    max_distance_km: float = 50.0,
    max_time_difference_hours: float = 3.0
) -> dict:
    """
    Checks whether current weather observations are geographically
    and temporally relevant to a citizen's disaster report.

    This function does not confirm whether a disaster occurred.
    """

    reasons = []

    # --------------------------------------------------
    # 1. Extract report and weather coordinates
    # --------------------------------------------------

    report_lat = get_value(report, "latitude")
    report_lon = get_value(report, "longitude")

    weather_coordinates = weather.get("coordinates", {})

    weather_lat = weather_coordinates.get("latitude")
    weather_lon = weather_coordinates.get("longitude")

    location_status = "unknown"
    distance_km = None

    if (
        report_lat is not None
        and report_lon is not None
        and weather_lat is not None
        and weather_lon is not None
    ):
        distance_km = calculate_distance(
            report_lat,
            report_lon,
            weather_lat,
            weather_lon
        )

        if distance_km <= max_distance_km:
            location_status = "nearby"
            reasons.append("Weather observation is geographically nearby.")
        else:
            location_status = "too_far"
            reasons.append("Weather observation is too far from the incident.")

    else:
        reasons.append("Coordinates are missing; geographical relevance cannot be assessed.")

    # --------------------------------------------------
    # 2. Compare incident time and observation time
    # --------------------------------------------------

    incident_time = get_value(report, "incident_time")
    observation_time = weather.get("observation_time_utc")

    time_status = "unknown"
    time_difference_hours = None

    def parse_datetime(value: Any) -> Optional[datetime]:

        if isinstance(value, datetime):
            parsed = value

        elif isinstance(value, str):
            try:
                parsed = datetime.fromisoformat(
                    value.replace("Z", "+00:00")
                )
            except ValueError:
                return None

        else:
            return None

        # Treat naive datetimes as UTC only when the
        # incoming value is already known to represent UTC.
        if parsed.tzinfo is None:
            return None

        return parsed.astimezone(timezone.utc)

    incident_dt = parse_datetime(incident_time)
    observation_dt = parse_datetime(observation_time)

    if incident_dt and observation_dt:

        time_difference_hours = abs(
            (observation_dt - incident_dt).total_seconds()
        ) / 3600

        if time_difference_hours <= max_time_difference_hours:
            time_status = "close"
            reasons.append("Weather observation is close to the reported incident time.")
        else:
            time_status = "too_far"
            reasons.append("Weather observation is too far from the incident time.")

    else:
        reasons.append("Incident time or observation time is missing or invalid.")

    # --------------------------------------------------
    # 3. Determine overall relevance
    # --------------------------------------------------

    if location_status == "too_far" or time_status == "too_far":
        assessment = "not_relevant"

    elif location_status == "nearby" and time_status == "close":
        assessment = "relevant"

    else:
        assessment = "requires_review"

    return {
        "weather_source": weather.get("source", "Unknown"),
        "location_status": location_status,
        "distance_km": round(distance_km, 2) if distance_km is not None else None,
        "time_status": time_status,
        "time_difference_hours": (
            round(time_difference_hours, 2)
            if time_difference_hours is not None
            else None
        ),
        "assessment": assessment,
        "reasons": reasons
    }

def assess_weather_conditions(
    disaster_type: str,
    weather: dict
) -> dict:
    """
    Examines weather measurements for relevance to a reported
    natural disaster.

    This function identifies supporting weather indicators.
    It does not confirm the occurrence of a disaster.
    """

    disaster = disaster_type.strip().lower()

    rainfall = weather.get("rainfall_mm", {})
    rainfall_1h = rainfall.get("last_1_hour")
    rainfall_3h = rainfall.get("last_3_hours")

    wind_speed = weather.get("wind_speed_mps")
    temperature = weather.get("temperature_celsius")

    indicators = []
    missing_data = []

    # ---------------------------------------------
    # 1. Flooding
    # ---------------------------------------------

    if disaster in ("flooding", "flood"):

        if rainfall_1h is not None and rainfall_1h > 0:
            indicators.append(
                "Rainfall was observed during the previous hour."
            )

        if rainfall_3h is not None and rainfall_3h > 0:
            indicators.append(
                "Rainfall was observed during the previous three hours."
            )

        if rainfall_1h is None and rainfall_3h is None:
            missing_data.append("Rainfall measurements are unavailable.")

    # ---------------------------------------------
    # 2. Heavy rainfall
    # ---------------------------------------------

    elif disaster in ("heavy rainfall", "rainstorm"):

        if rainfall_1h is not None:
            indicators.append(
                f"Rainfall in the previous hour: {rainfall_1h} mm."
            )
        else:
            missing_data.append("One-hour rainfall data is unavailable.")

        if rainfall_3h is not None:
            indicators.append(
                f"Rainfall in the previous three hours: {rainfall_3h} mm."
            )
        else:
            missing_data.append("Three-hour rainfall data is unavailable.")

    # ---------------------------------------------
    # 3. Cyclone and windstorm
    # ---------------------------------------------

    elif disaster in ("cyclone", "windstorm"):

        if wind_speed is not None:
            indicators.append(
                f"Observed wind speed: {wind_speed} m/s."
            )
        else:
            missing_data.append("Wind speed data is unavailable.")

    # ---------------------------------------------
    # 4. Heatwave
    # ---------------------------------------------

    elif disaster == "heatwave":

        if temperature is not None:
            indicators.append(
                f"Observed temperature: {temperature} °C."
            )
        else:
            missing_data.append("Temperature data is unavailable.")

    # ---------------------------------------------
    # 5. Cold wave
    # ---------------------------------------------

    elif disaster == "cold wave":

        if temperature is not None:
            indicators.append(
                f"Observed temperature: {temperature} °C."
            )
        else:
            missing_data.append("Temperature data is unavailable.")

    # ---------------------------------------------
    # 6. Other disasters
    # ---------------------------------------------

    else:
        missing_data.append(
            "No weather assessment rule is currently defined "
            "for this disaster type."
        )

    # ---------------------------------------------
    # 7. Preliminary assessment
    # ---------------------------------------------

    if indicators:
        assessment = "weather_indicators_present"

    elif missing_data:
        assessment = "insufficient_weather_data"

    else:
        assessment = "no_supporting_indicator"

    return {
        "disaster_type": disaster_type,
        "assessment": assessment,
        "weather_indicators": indicators,
        "missing_data": missing_data,
        "note": (
            "Weather observations provide supporting context only. "
            "They do not independently confirm a disaster."
        )
    }

def match_weather_with_report(
    report: dict,
    weather: dict
) -> dict:
    """
    Combines geographical/time relevance with
    disaster-specific weather condition assessment.
    """

    disaster_type = get_value(report, "disaster_type", "")

    # Check geographical and temporal relevance
    relevance_result = compare_weather_relevance(
        report,
        weather
    )

    # Examine disaster-specific weather indicators
    condition_result = assess_weather_conditions(
        disaster_type,
        weather
    )

    # Determine the overall assessment
    if relevance_result["assessment"] == "not_relevant":
        overall_assessment = "not_relevant"

    elif relevance_result["assessment"] == "requires_review":
        overall_assessment = "requires_review"

    elif condition_result["assessment"] == "weather_indicators_present":
        overall_assessment = "supporting_weather_evidence"

    else:
        overall_assessment = "insufficient_weather_evidence"

    return {
        "report_id": get_value(report, "report_id"),
        "disaster_type": disaster_type,
        "weather_source": weather.get("source", "Unknown"),

        "overall_assessment": overall_assessment,

        "relevance_check": relevance_result,
        "condition_check": condition_result,

        "note": (
            "Weather evidence is supplementary and cannot "
            "independently confirm a disaster."
        )
    }
