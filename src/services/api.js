
import axios from 'axios'

const baseURL = (
 import.meta.env.VITE_API_BASE_URL ||
'http://127.0.0.1:8001/api'
).replace(/\/$/, '')

export const api = axios.create({
  baseURL,
  timeout: 30000,
})

export const fetchSummary = () => api.get('/summary')

export const fetchWeather = (latitude = 13.5503, longitude = 78.5029) =>
  api.get('/weather', { params: { latitude, longitude } })

export const fetchRisk = (latitude = 13.5503, longitude = 78.5029) =>
  api.get('/risk', { params: { latitude, longitude } })

export const fetchIncidents = () => api.get('/incidents')
export const createIncident = (data) => api.post('/incidents', data)

export const updateIncidentStatus = (id, status) =>
  api.patch(`/incidents/${id}/status`, { status })

export const fetchShelters = () => api.get('/shelters')
export const fetchAlerts = () => api.get('/alerts')

export const fetchFireHotspots = (params = {}) =>
  api.get('/fire/hotspots', { params })

export const fetchHealth = () => api.get('/health')

export const fetchEarthquakes = (period = 'day') =>
  api.get('/earthquakes', { params: { period } })

export const predictLifecycleRisk = (data) =>
  api.post('/lifecycle/predict', data)

export const fetchRecoveryAssessments = () =>
  api.get('/recovery-assessments')

export const createRecoveryAssessment = (data) =>
  api.post('/recovery-assessments', data)

export const fetchDrivingRoute = (params) =>
  api.get('/routes/drive', { params })
