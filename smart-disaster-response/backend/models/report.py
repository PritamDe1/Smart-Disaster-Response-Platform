from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class CitizenReport(BaseModel):

    report_id: Optional[str] = None

    # Type of disaster reported
    disaster_type: str = Field(min_length=2)

    # Location reported by the citizen
    location: str = Field(min_length=2)

    # Coordinates of the incident location
    latitude: Optional[float] = Field(
        default=None,
        ge=-90,
        le=90
    )

    longitude: Optional[float] = Field(
        default=None,
        ge=-180,
        le=180
    )

    # Description of what happened
    incident_details: str = Field(min_length=5)

    # When the incident reportedly occurred
    incident_time: Optional[datetime] = None