
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime
import os
import requests

from app.database import SessionLocal, Incident, RecoveryAssessment
from app.schemas import (
    IncidentCreate,
    IncidentStatusUpdate,
    LifecyclePredictionRequest,
    RecoveryAssessmentCreate,
)
from app.weather_service import get_weather
from app.risk_engine import flood_risk
from app.ml_model import predict_demo_risk
from app.data_service import SHELTERS, get_demo_alerts
from app.fire_service import (
    get_fire_hotspots,
    FirmsConfigError,
    FirmsProviderError,
)


# =========================================================
# 1. CREATE FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="DisasterLens AI",
    description="Intelligent Disaster Detection, Risk Prediction & Emergency Response System",
    version="1.0.0",
)


# =========================================================
# 2. CORS CONFIGURATION
# =========================================================

# Supports local Vite frontend ports and additional origins
# supplied through the CORS_ORIGINS environment variable.

configured_origins = os.getenv("CORS_ORIGINS", "")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5177",
    "http://127.0.0.1:5177",
]

allowed_origins.extend(
    origin.strip().rstrip("/")
    for origin in configured_origins.split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys(allowed_origins)),
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# 3. ROAD ROUTE LOOKUP (OSRM PUBLIC DEMO SERVICE)
# =========================================================

@app.get("/api/routes/drive")
def driving_route(
    start_lat: float,
    start_lon: float,
    end_lat: float,
    end_lon: float,
):
    for value, low, high, label in [
        (start_lat, -90, 90, "start_lat"),
        (end_lat, -90, 90, "end_lat"),
        (start_lon, -180, 180, "start_lon"),
        (end_lon, -180, 180, "end_lon"),
    ]:
        if not low <= value <= high:
            raise HTTPException(
                status_code=400,
                detail=f"{label} is outside valid coordinate range",
            )

    url = (
        "https://router.project-osrm.org/route/v1/driving/"
        f"{start_lon},{start_lat};{end_lon},{end_lat}"
    )

    try:
        response = requests.get(
            url,
            params={
                "overview": "full",
                "geometries": "geojson",
                "steps": "false",
            },
            timeout=25,
        )
        response.raise_for_status()
        payload = response.json()

        if payload.get("code") != "Ok" or not payload.get("routes"):
            raise HTTPException(
                status_code=404,
                detail="No road route was found for these coordinates.",
            )

        route = payload["routes"][0]

        return {
            "source": "OSRM public demonstration routing service",
            "distance_km": round(route.get("distance", 0) / 1000, 2),
            "duration_minutes": round(route.get("duration", 0) / 60),
            "coordinates": [
                [point[1], point[0]]
                for point in route.get("geometry", {}).get(
                    "coordinates", []
                )
            ],
            "notice": (
                "This is a shortest/fastest road-route prototype, "
                "not a verified safe evacuation route. It does not "
                "account for live closures, flood depth, fire boundaries "
                "or official evacuation orders. Confirm routes with "
                "local authorities."
            ),
        }

    except requests.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Routing service unavailable: {exc}",
        )


# =========================================================
# 4. ROOT ENDPOINT
# =========================================================

@app.get("/")
def root():
    return {
        "message": "DisasterLens AI API is running",
        "status": "connected",
        "prototype": True,
        "docs": "/docs",
    }


# =========================================================
# 5. HEALTH CHECK
# =========================================================

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "message": "Backend connected successfully",
        "time": datetime.utcnow().isoformat(),
    }


# =========================================================
# 6. WEATHER API
# =========================================================

@app.get("/api/weather")
def weather(
    latitude: float = 13.5503,
    longitude: float = 78.5029,
):
    try:
        return get_weather(latitude, longitude)

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Weather provider unavailable: {str(exc)}",
        )


# =========================================================
# 7. FLOOD RISK PREDICTION
# =========================================================

@app.get("/api/risk")
def risk(
    latitude: float = 13.5503,
    longitude: float = 78.5029,
):
    try:
        data = get_weather(latitude, longitude)

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Weather provider unavailable: {str(exc)}",
        )

    current = data.get("current", {})
    hourly = data.get("hourly", {})

    precip = current.get("precipitation") or 0
    humidity = current.get("relative_humidity_2m") or 0
    wind = current.get("wind_speed_10m") or 0

    forecast = max(
        hourly.get("precipitation", [])[:24] or [0]
    )

    result = flood_risk(
        precip,
        humidity,
        wind,
        forecast,
    )

    ml = predict_demo_risk(
        precip,
        forecast,
        humidity,
        wind,
        100,
    )

    return {
        "location": {
            "latitude": latitude,
            "longitude": longitude,
        },
        "weather": current,
        "forecast_max_hourly_rain_mm": forecast,
        "risk": result,
        "ml_demo": ml,
        "notice": (
            "Prototype indicator trained/evaluated on synthetic data. "
            "Not an official warning or validated hazard forecast."
        ),
    }


# =========================================================
# 8. LIVE USGS EARTHQUAKE FEED
# =========================================================

@app.get("/api/earthquakes")
def earthquakes(period: str = "day"):

    feeds = {
        "hour": (
            "https://earthquake.usgs.gov/earthquakes/feed/v1.0/"
            "summary/all_hour.geojson"
        ),
        "day": (
            "https://earthquake.usgs.gov/earthquakes/feed/v1.0/"
            "summary/all_day.geojson"
        ),
        "week": (
            "https://earthquake.usgs.gov/earthquakes/feed/v1.0/"
            "summary/all_week.geojson"
        ),
        "month": (
            "https://earthquake.usgs.gov/earthquakes/feed/v1.0/"
            "summary/all_month.geojson"
        ),
    }

    if period not in feeds:
        raise HTTPException(
            status_code=400,
            detail="period must be hour, day, week, or month",
        )

    try:
        response = requests.get(feeds[period], timeout=20)
        response.raise_for_status()

        payload = response.json()
        features = payload.get("features", [])
        events = []

        for feature in features:
            props = feature.get("properties", {})
            coords = feature.get("geometry", {}).get(
                "coordinates",
                [None, None, None],
            )

            events.append({
                "id": feature.get("id"),
                "place": props.get("place"),
                "magnitude": props.get("mag"),
                "time": props.get("time"),
                "url": props.get("url"),
                "status": props.get("status"),
                "tsunami": props.get("tsunami"),
                "longitude": (
                    coords[0] if len(coords) > 0 else None
                ),
                "latitude": (
                    coords[1] if len(coords) > 1 else None
                ),
                "depth_km": (
                    coords[2] if len(coords) > 2 else None
                ),
            })

        return {
            "source": "USGS Earthquake Hazards Program",
            "period": period,
            "retrieved_at": datetime.utcnow().isoformat() + "Z",
            "count": len(events),
            "earthquakes": events,
            "notice": (
                "Live public earthquake feed. Event magnitudes "
                "and locations may be revised by USGS."
            ),
        }

    except requests.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"USGS feed unavailable: {exc}",
        )


# =========================================================
# 9. NASA FIRMS FIRE HOTSPOTS
# =========================================================

@app.get("/api/fire/hotspots")
def fire_hotspots(
    west: float = 78.0,
    south: float = 13.0,
    east: float = 79.0,
    north: float = 14.0,
    days: int = 1,
    source: str = "VIIRS_SNPP_NRT",
):

    if not (
        -180 <= west < east <= 180
        and -90 <= south < north <= 90
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid bounding box. Require west < east "
                "and south < north."
            ),
        )

    if (east - west) > 30 or (north - south) > 30:
        raise HTTPException(
            status_code=400,
            detail=(
                "Bounding box is too large. Maximum span "
                "is 30 degrees per axis."
            ),
        )

    if not 1 <= days <= 5:
        raise HTTPException(
            status_code=400,
            detail="days must be between 1 and 5.",
        )

    try:
        rows = get_fire_hotspots(
            west,
            south,
            east,
            north,
            days,
            source,
        )

        return {
            "source": "NASA FIRMS",
            "sensor_source": source,
            "days": days,
            "bbox": [west, south, east, north],
            "count": len(rows),
            "hotspots": rows,
            "notice": (
                "Satellite thermal detections are hotspots, "
                "not confirmed ground fires. Verify with local authorities."
            ),
        }

    except FirmsConfigError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        )

    except FirmsProviderError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# =========================================================
# 10. CONVERT INCIDENT DATABASE RECORD TO JSON
# =========================================================

def incident_dict(item):
    return {
        "id": item.id,
        "title": item.title,
        "disaster_type": item.disaster_type,
        "severity": item.severity,
        "status": item.status,
        "description": item.description,
        "location": item.location,
        "latitude": item.latitude,
        "longitude": item.longitude,
        "contact": item.contact,
        "created_at": (
            item.created_at.isoformat()
            if item.created_at
            else None
        ),
    }


# =========================================================
# 11. GET ALL INCIDENTS
# =========================================================

@app.get("/api/incidents")
def list_incidents():

    db: Session = SessionLocal()

    try:
        items = (
            db.query(Incident)
            .order_by(desc(Incident.created_at))
            .all()
        )

        return [incident_dict(item) for item in items]

    finally:
        db.close()


# =========================================================
# 12. CREATE NEW INCIDENT
# =========================================================

@app.post("/api/incidents", status_code=201)
def create_incident(payload: IncidentCreate):

    db = SessionLocal()

    try:
        payload_data = (
            payload.model_dump()
            if hasattr(payload, "model_dump")
            else payload.dict()
        )

        item = Incident(**payload_data)

        db.add(item)
        db.commit()
        db.refresh(item)

        return incident_dict(item)

    finally:
        db.close()


# =========================================================
# 13. UPDATE INCIDENT STATUS
# =========================================================

@app.patch("/api/incidents/{incident_id}/status")
def update_incident_status(
    incident_id: int,
    payload: IncidentStatusUpdate,
):

    allowed = {
        "Reported",
        "Monitoring",
        "Assigned",
        "Resolved",
    }

    if payload.status not in allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of {sorted(allowed)}",
        )

    db = SessionLocal()

    try:
        item = (
            db.query(Incident)
            .filter(Incident.id == incident_id)
            .first()
        )

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Incident not found",
            )

        item.status = payload.status

        db.commit()
        db.refresh(item)

        return incident_dict(item)

    finally:
        db.close()


# =========================================================
# 14. SHELTER INFORMATION
# =========================================================

@app.get("/api/shelters")
def shelters():
    return SHELTERS


# =========================================================
# 15. DISASTER ALERTS
# =========================================================

@app.get("/api/alerts")
def alerts():
    return get_demo_alerts()


# =========================================================
# 16. DASHBOARD SUMMARY
# =========================================================

@app.get("/api/summary")
def summary():

    db = SessionLocal()

    try:
        incidents = db.query(Incident).all()

        return {
            "incident_count": len(incidents),

            "active_incidents": sum(
                1 for item in incidents
                if item.status != "Resolved"
            ),

            "resolved_incidents": sum(
                1 for item in incidents
                if item.status == "Resolved"
            ),

            "high_severity": sum(
                1 for item in incidents
                if item.severity in ("High", "Critical")
            ),

            "shelter_count": len(SHELTERS),

            "alerts_count": len(get_demo_alerts()),
        }

    finally:
        db.close()


# =========================================================
# 17. BEFORE: MULTI-HAZARD RISK SCREENING
# =========================================================

@app.post("/api/lifecycle/predict")
def lifecycle_prediction(payload: LifecyclePredictionRequest):
    """
    Transparent prototype screening using live Open-Meteo
    observations and user-supplied terrain, land, soil and
    historical-event inputs.

    This is not an official forecast.
    """

    hazard = payload.disaster_type.strip().lower()

    supported = {
        "flood",
        "landslide",
        "cyclone",
        "wildfire",
    }

    if hazard not in supported:
        raise HTTPException(
            status_code=400,
            detail=(
                "Supported screening types: "
                f"{', '.join(sorted(supported))}. "
                "Earthquakes are monitored, not predicted."
            ),
        )

    try:
        weather_data = get_weather(
            payload.latitude,
            payload.longitude,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=(
                "Live weather unavailable; prediction not calculated: "
                f"{exc}"
            ),
        )

    current = weather_data.get("current", {})
    hourly = weather_data.get("hourly", {})

    rain_values = [
        float(value or 0)
        for value in (hourly.get("precipitation") or [])[:24]
    ]

    rain_24h = sum(rain_values)
    peak_rain = max(rain_values or [0])

    wind = float(current.get("wind_speed_10m") or 0)
    humidity = float(current.get("relative_humidity_2m") or 0)
    temperature = float(current.get("temperature_2m") or 0)

    factors = {}

    if hazard == "flood":

        factors["24-hour forecast rainfall"] = min(
            45,
            rain_24h * 1.5,
        )

        factors["low elevation"] = (
            15 if payload.elevation_m < 100
            else (7 if payload.elevation_m < 300 else 0)
        )

        factors["urban land cover"] = (
            8 if payload.land_cover.lower() == "urban" else 0
        )

        factors["clay soil"] = (
            7 if payload.soil_type.lower() == "clay" else 0
        )

    elif hazard == "landslide":

        factors["24-hour forecast rainfall"] = min(
            35,
            rain_24h * 1.2,
        )

        factors["steep slope"] = min(
            30,
            max(0, payload.slope_degrees - 5) * 1.2,
        )

        factors["low vegetation cover"] = (
            12
            if payload.land_cover.lower() in {"bare", "urban"}
            else 0
        )

        factors["clay soil"] = (
            8 if payload.soil_type.lower() == "clay" else 0
        )

    elif hazard == "cyclone":

        factors["current wind speed"] = min(
            45,
            wind * 1.1,
        )

        factors["forecast peak hourly rainfall"] = min(
            25,
            peak_rain * 1.5,
        )

        factors["low elevation/coastal exposure proxy"] = (
            10 if payload.elevation_m < 30 else 0
        )

    else:  # wildfire

        factors["high temperature"] = min(
            25,
            max(0, temperature - 25) * 2,
        )

        factors["low humidity"] = min(
            25,
            max(0, 60 - humidity) * 0.8,
        )

        factors["wind speed"] = min(
            20,
            wind * 0.5,
        )

        factors["dry/bare land cover"] = (
            15
            if payload.land_cover.lower() in {"bare", "grassland"}
            else 0
        )

        factors["recent rainfall (dampening factor)"] = -min(
            15,
            rain_24h * 0.5,
        )

    factors["historical event record"] = min(
        15,
        payload.historical_events * 5,
    )

    score = max(
        0,
        min(100, round(sum(factors.values()))),
    )

    level = (
        "Low" if score < 25
        else "Moderate" if score < 50
        else "High" if score < 75
        else "Critical"
    )

    recommendations = {
        "flood": [
            "Keep drains and water channels clear",
            "Identify higher ground and evacuation routes",
            "Monitor official rainfall and flood bulletins",
        ],

        "landslide": [
            "Avoid steep slopes during heavy rain",
            "Watch for cracks, leaning trees and unusual ground movement",
            "Keep access to a safe evacuation route",
        ],

        "cyclone": [
            "Secure loose outdoor objects",
            "Prepare essential supplies and charged devices",
            "Follow official cyclone bulletins and evacuation orders",
        ],

        "wildfire": [
            "Remove dry vegetation around buildings",
            "Avoid outdoor burning",
            "Prepare a clear evacuation route and monitor fire advisories",
        ],
    }[hazard]

    return {
        "stage": "before",
        "location": payload.location,
        "disaster_type": hazard.title(),
        "risk_score": score,
        "risk_level": level,

        "factor_scores": {
            key: round(value, 1)
            for key, value in factors.items()
        },

        "environment": {
            "temperature_c": temperature,
            "humidity_percent": humidity,
            "current_rain_mm": current.get("precipitation"),
            "forecast_rain_next_24h_mm": round(rain_24h, 1),
            "peak_hourly_rain_mm": round(peak_rain, 1),
            "wind_speed_kmh": wind,
        },

        "population_exposed_input": payload.population_exposed,

        "recommendations": recommendations,

        "weather_source": "Open-Meteo forecast API",

        "retrieved_at": datetime.utcnow().isoformat() + "Z",

        "notice": (
            "Educational rule-based screening prototype, not a "
            "validated AI model, official warning, or substitute "
            "for local authorities. The score is not a probability."
        ),
    }


# =========================================================
# 18. AFTER: DAMAGE / RECOVERY ASSESSMENT RECORDS
# =========================================================

def recovery_dict(item):
    return {
        "id": item.id,
        "incident_id": item.incident_id,
        "location": item.location,
        "disaster_type": item.disaster_type,
        "people_affected": item.people_affected,
        "houses_damaged": item.houses_damaged,
        "infrastructure_damage": item.infrastructure_damage,
        "relief_status": item.relief_status,
        "recovery_notes": item.recovery_notes,
        "created_at": (
            item.created_at.isoformat()
            if item.created_at
            else None
        ),
    }


@app.get("/api/recovery-assessments")
def list_recovery_assessments():

    db = SessionLocal()

    try:
        records = (
            db.query(RecoveryAssessment)
            .order_by(desc(RecoveryAssessment.created_at))
            .all()
        )

        return [
            recovery_dict(item)
            for item in records
        ]

    finally:
        db.close()


@app.post("/api/recovery-assessments", status_code=201)
def create_recovery_assessment(
    payload: RecoveryAssessmentCreate,
):

    db = SessionLocal()

    try:
        data = (
            payload.model_dump()
            if hasattr(payload, "model_dump")
            else payload.dict()
        )

        item = RecoveryAssessment(**data)

        db.add(item)
        db.commit()
        db.refresh(item)

        return recovery_dict(item)

    finally:
        db.close()
