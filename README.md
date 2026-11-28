# DisasterLens AI — Intelligent Disaster Detection, Risk Prediction & Emergency Response System

A full-stack academic disaster-management prototype built with React + Vite, FastAPI and SQLite. The interface retains the deep-ocean navy/blue gradient theme, sidebar navigation, dashboard cards, maps, charts and animated team showcase from the supplied project.

> **Important:** This is a student prototype, not an emergency warning or dispatch service. Risk screening is rule-based and educational, not a validated probability forecast. The route planner returns a road route from a public demo routing service; it does not verify evacuation safety, road closures, flood depth or official evacuation orders. Shelter and alert records may be illustrative. Always follow official authorities.

## 14 dashboard modules

1. **Overview** — system summary, weather, risk indicator, incidents, shelters, alerts and charts.
2. **Disaster Map** — map view of project incident and shelter records.
3. **Weather** — current and forecast weather from Open-Meteo.
4. **Fire Hotspots** — recent NASA FIRMS satellite thermal detections for a user-selected bounding box.
5. **Earthquakes** — public USGS earthquake feed.
6. **Risk Prediction** — user-entered location and terrain details combined with live weather for transparent rule-based risk screening.
7. **Incidents** — create and update incident records stored in SQLite.
8. **Alerts** — current prototype/informational alerts; not an official warning feed.
9. **Shelters & Rescue** — shelter records and incident context; verify locations/capacity with local authorities.
10. **Evacuation Routes** — user-entered start/destination coordinates routed through the OSRM public demo service. It is not a verified safe evacuation route.
11. **Damage Assessment & Recovery** — enter post-disaster impacts and save recovery assessments in SQLite.
12. **Analytics & Reports** — charts and statistics based on the project's available records.
13. **Disaster Reports** — export a JSON project snapshot, incident CSV, or print the report page.
14. **Team & About** — five role cards and rotating team showcase. Names/photos are placeholders and must be replaced with approved team details.

## Requirements

- Windows 10/11
- Python 3.10 or newer (Python 3.11/3.12 recommended)
- Node.js LTS and npm compatible with Vite 8 (Node 20.19+ or 22.12+)
- Internet connection for Open-Meteo, USGS, NASA FIRMS, map tiles and route lookup

## Run the backend (PowerShell)

Open PowerShell in the project folder:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

If you have a NASA FIRMS MAP_KEY, add it to `backend/.env` as `NASA_FIRMS_MAP_KEY=your_key`. Fire Hotspots will return a clear configuration error if this key is missing. Do not upload or share your real `.env` file.

Start the API:

```powershell
uvicorn app.main:app --reload
```

Backend: `http://127.0.0.1:8000`  
API docs: `http://127.0.0.1:8000/docs`  
Health check: `http://127.0.0.1:8000/api/health`

If PowerShell blocks virtual-environment activation, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

Keep this terminal open.

## Run the frontend

Open a second terminal in the project folder:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The API default is `http://127.0.0.1:8000/api`. If your backend runs elsewhere, create `frontend/.env` with:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Restart Vite after changing frontend environment variables.

## Main backend endpoints

- `GET /api/health`
- `GET /api/summary`
- `GET /api/weather?latitude=...&longitude=...`
- `GET /api/risk?latitude=...&longitude=...`
- `POST /api/lifecycle/predict`
- `GET /api/earthquakes?period=day`
- `GET /api/fire/hotspots?west=78&south=13&east=79&north=14&days=1&source=VIIRS_SNPP_NRT`
- `GET /api/incidents`, `POST /api/incidents`, `PATCH /api/incidents/{id}/status`
- `GET /api/shelters`, `GET /api/alerts`
- `GET /api/routes/drive?start_lat=...&start_lon=...&end_lat=...&end_lon=...`
- `GET /api/recovery-assessments`, `POST /api/recovery-assessments`

## Data source and prototype notes

- **Open-Meteo:** live weather and forecast values for supplied coordinates.
- **NASA FIRMS:** near-real-time satellite thermal anomaly detections; a hotspot is not proof of a ground fire. A free MAP_KEY is required.
- **USGS:** public worldwide earthquake event feed; it does not predict earthquakes.
- **OSRM demo routing:** road geometry, estimated distance and duration; no live hazard-aware route safety.
- **SQLite:** locally stored incidents and recovery assessments.
- **Alerts and shelters:** existing project data-service records are illustrative/prototype data unless independently verified and replaced with official feeds.
- **Risk screening:** transparent rule-based scoring based on user entries and retrieved weather. It is not a validated machine-learning forecast or official warning.

## Team page setup

Edit `frontend/src/pages/Team.jsx` and replace the five sample developer names, roles and sample portrait URLs with your actual team information and approved photographs before your project demonstration.

## Troubleshooting

- If the dashboard says **API disconnected**, keep the backend terminal running and open `http://127.0.0.1:8000/api/health`.
- If the frontend uses another port, the current CORS list already includes localhost ports 5173 and 5177. Add other local origins to `CORS_ORIGINS` if needed.
- If Fire Hotspots reports a missing MAP_KEY, configure `backend/.env` and restart FastAPI.
- A zero NASA FIRMS result means the selected area/time/source returned no detections; it does not prove the area is safe.
- If npm reports dependency issues, use a current Node.js LTS version and run `npm install` inside `frontend`.

