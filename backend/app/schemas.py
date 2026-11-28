from pydantic import BaseModel, Field


class IncidentCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    disaster_type: str = Field(min_length=2, max_length=40)
    severity: str = "Moderate"
    description: str = Field(default="", max_length=1000)
    location: str = Field(min_length=2, max_length=200)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    contact: str = Field(default="", max_length=80)

class IncidentStatusUpdate(BaseModel):
    status: str

class LifecyclePredictionRequest(BaseModel):
    location: str = Field(min_length=2, max_length=200)
    disaster_type: str = Field(min_length=3, max_length=30)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    elevation_m: float = Field(default=100, ge=-500, le=9000)
    slope_degrees: float = Field(default=5, ge=0, le=90)
    land_cover: str = Field(default="mixed", max_length=30)
    soil_type: str = Field(default="loam", max_length=30)
    historical_events: int = Field(default=0, ge=0, le=100)
    population_exposed: int = Field(default=0, ge=0, le=100000000)


class RecoveryAssessmentCreate(BaseModel):
    incident_id: int | None = Field(default=None, ge=1)
    location: str = Field(min_length=2, max_length=200)
    disaster_type: str = Field(min_length=3, max_length=40)
    people_affected: int = Field(default=0, ge=0)
    houses_damaged: int = Field(default=0, ge=0)
    infrastructure_damage: str = Field(default="Not assessed", max_length=500)
    relief_status: str = Field(default="Assessment pending", max_length=50)
    recovery_notes: str = Field(default="", max_length=2000)
