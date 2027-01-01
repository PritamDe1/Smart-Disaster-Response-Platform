from app.models.report import CitizenReport


report = CitizenReport(
    report_id="INC001",
    disaster_type="flooding",
    location="Cuttack, Odisha",
    incident_details=(
        "Heavy rainfall has caused water "
        "to enter residential areas."
    ),
    incident_time="2026-11-24T10:30:00"
)

print("Citizen report created successfully!")
print(report)