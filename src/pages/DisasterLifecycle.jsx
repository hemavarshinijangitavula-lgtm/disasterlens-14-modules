import { useEffect, useState } from 'react'
import { Activity, AlertTriangle, ClipboardCheck, CloudRain, RefreshCw, ShieldCheck } from 'lucide-react'
import { createIncident, createRecoveryAssessment, fetchEarthquakes, fetchIncidents, fetchRecoveryAssessments, fetchWeather, predictLifecycleRisk } from '../services/api'
import RiskBadge from '../components/RiskBadge'

const initialPrediction = {
  location: '', disaster_type: 'Flood',
  latitude: '', longitude: '', elevation_m: '',
  slope_degrees: '', land_cover: 'mixed', soil_type: 'loam',
  historical_events: '', population_exposed: ''
}

export default function DisasterLifecycle({ initialStage = 'before', stageOnly = false }) {
  const [stage, setStage] = useState(initialStage)
  const [predictionForm, setPredictionForm] = useState(initialPrediction)
  const [prediction, setPrediction] = useState(null)
  const [predicting, setPredicting] = useState(false)
  const [predictionError, setPredictionError] = useState('')
  const [live, setLive] = useState(null)
  const [incidents, setIncidents] = useState([])
  const [monitorError, setMonitorError] = useState('')
  const [incidentForm, setIncidentForm] = useState({ title: '', disaster_type: 'Flood', severity: 'Moderate', location: '', latitude: '13.5503', longitude: '78.5029', description: '', contact: '' })
  const [incidentMessage, setIncidentMessage] = useState('')
  const [recoveryForm, setRecoveryForm] = useState({ incident_id: '', location: '', disaster_type: 'Flood', people_affected: '0', houses_damaged: '0', infrastructure_damage: '', relief_status: 'Assessment pending', recovery_notes: '' })
  const [recoveries, setRecoveries] = useState([])
  const [recoveryMessage, setRecoveryMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const loadMonitoring = async () => {
    setMonitorError('')
    if (!predictionForm.latitude || !predictionForm.longitude) { setMonitorError('Enter latitude and longitude in the risk screening form before loading location-specific monitoring.'); return }
    try {
      const [weatherRes, quakeRes, incidentRes] = await Promise.all([
        fetchWeather(Number(predictionForm.latitude), Number(predictionForm.longitude)),
        fetchEarthquakes('day'), fetchIncidents()
      ])
      setLive({ weather: weatherRes.data, earthquakes: quakeRes.data })
      setIncidents(incidentRes.data)
    } catch (err) {
      setMonitorError(err.response?.data?.detail || err.message || 'Could not load live monitoring data.')
    }
  }

  const loadRecoveries = async () => {
    try { const response = await fetchRecoveryAssessments(); setRecoveries(response.data) }
    catch (err) { setRecoveryMessage(err.response?.data?.detail || 'Could not load recovery records. Check backend connection.') }
  }

  useEffect(() => { if (predictionForm.latitude && predictionForm.longitude) loadMonitoring(); if (initialStage === 'after') loadRecoveries() }, [])

  const runPrediction = async (event) => {
    event.preventDefault(); setPredicting(true); setPredictionError(''); setPrediction(null)
    try {
      const payload = { ...predictionForm }
      for (const key of ['latitude', 'longitude', 'elevation_m', 'slope_degrees']) payload[key] = Number(payload[key])
      for (const key of ['historical_events', 'population_exposed']) payload[key] = Number(payload[key])
      const response = await predictLifecycleRisk(payload)
      setPrediction(response.data)
    } catch (err) { setPredictionError(err.response?.data?.detail || err.message || 'Prediction could not be calculated.') }
    finally { setPredicting(false) }
  }

  const submitIncident = async (event) => {
    event.preventDefault(); setSaving(true); setIncidentMessage('')
    try {
      await createIncident({ ...incidentForm, latitude: Number(incidentForm.latitude), longitude: Number(incidentForm.longitude) })
      setIncidentMessage('Incident report saved in the DisasterLens database.')
      setIncidentForm({ ...incidentForm, title: '', location: '', description: '', contact: '' })
      await loadMonitoring()
    } catch (err) { setIncidentMessage(err.response?.data?.detail || 'Incident could not be saved.') }
    finally { setSaving(false) }
  }

  const submitRecovery = async (event) => {
    event.preventDefault(); setSaving(true); setRecoveryMessage('')
    try {
      const payload = { ...recoveryForm, incident_id: recoveryForm.incident_id ? Number(recoveryForm.incident_id) : null, people_affected: Number(recoveryForm.people_affected), houses_damaged: Number(recoveryForm.houses_damaged) }
      await createRecoveryAssessment(payload)
      setRecoveryMessage('Damage and recovery assessment saved successfully.')
      setRecoveryForm({ ...recoveryForm, incident_id: '', people_affected: '0', houses_damaged: '0', infrastructure_damage: '', recovery_notes: '' })
      await loadRecoveries()
    } catch (err) { setRecoveryMessage(err.response?.data?.detail || 'Recovery assessment could not be saved.') }
    finally { setSaving(false) }
  }

  const current = live?.weather?.current || {}
  return <div className="page-content lifecycle-page">
    <section className="lifecycle-hero panel">
      <div><span className="eyebrow">DISASTER MANAGEMENT WORKFLOW</span><h2>{stageOnly ? (stage === 'before' ? 'AI Risk Prediction' : 'Damage Assessment & Recovery') : 'Before · During · After'}</h2><p>{stageOnly ? (stage === 'before' ? 'Combine your location and terrain inputs with live weather data for transparent risk screening.' : 'Record verified field damage, affected population and recovery progress.') : 'One workflow for risk screening, live situation monitoring, incident reporting and post-disaster recovery records.'}</p></div>
      <div className="lifecycle-hero-icon"><ShieldCheck size={44}/></div>
    </section>
    {!stageOnly && <div className="lifecycle-tabs" role="tablist" aria-label="Disaster stages">
      <button className={stage === 'before' ? 'active' : ''} onClick={() => setStage('before')}><CloudRain size={17}/> BEFORE <small>Predict & prepare</small></button>
      <button className={stage === 'during' ? 'active' : ''} onClick={() => setStage('during')}><Activity size={17}/> DURING <small>Monitor & respond</small></button>
      <button className={stage === 'after' ? 'active' : ''} onClick={() => setStage('after')}><ClipboardCheck size={17}/> AFTER <small>Assess & recover</small></button>
    </div>}

    {stage === 'before' && <>
      <section className="panel"><div className="panel-title"><div><h3>Pre-disaster risk screening</h3><p>Enter a location and local terrain information. Weather values are retrieved live.</p></div><span className="panel-chip">LIVE WEATHER + USER INPUTS</span></div>
        <form className="lifecycle-form" onSubmit={runPrediction}>
          <label>Location<input required value={predictionForm.location} onChange={e => setPredictionForm({ ...predictionForm, location: e.target.value })}/></label>
          <label>Disaster type<select value={predictionForm.disaster_type} onChange={e => setPredictionForm({ ...predictionForm, disaster_type: e.target.value })}>{['Flood', 'Landslide', 'Cyclone', 'Wildfire'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>Latitude<input type="number" step="any" required value={predictionForm.latitude} onChange={e => setPredictionForm({ ...predictionForm, latitude: e.target.value })}/></label>
          <label>Longitude<input type="number" step="any" required value={predictionForm.longitude} onChange={e => setPredictionForm({ ...predictionForm, longitude: e.target.value })}/></label>
          <label>Elevation (metres)<input type="number" step="any" value={predictionForm.elevation_m} onChange={e => setPredictionForm({ ...predictionForm, elevation_m: e.target.value })}/></label>
          <label>Terrain slope (degrees)<input type="number" min="0" max="90" step="any" value={predictionForm.slope_degrees} onChange={e => setPredictionForm({ ...predictionForm, slope_degrees: e.target.value })}/></label>
          <label>Land cover<select value={predictionForm.land_cover} onChange={e => setPredictionForm({ ...predictionForm, land_cover: e.target.value })}><option value="mixed">Mixed</option><option value="urban">Urban</option><option value="forest">Forest</option><option value="grassland">Grassland</option><option value="bare">Bare land</option></select></label>
          <label>Soil type<select value={predictionForm.soil_type} onChange={e => setPredictionForm({ ...predictionForm, soil_type: e.target.value })}><option value="loam">Loam</option><option value="clay">Clay</option><option value="sand">Sand</option><option value="rocky">Rocky</option></select></label>
          <label>Past disaster events<input type="number" min="0" value={predictionForm.historical_events} onChange={e => setPredictionForm({ ...predictionForm, historical_events: e.target.value })}/></label>
          <label>Population exposed (estimate)<input type="number" min="0" value={predictionForm.population_exposed} onChange={e => setPredictionForm({ ...predictionForm, population_exposed: e.target.value })}/></label>
          <div className="lifecycle-form-actions"><button className="primary-btn" disabled={predicting}>{predicting ? 'Analysing live conditions…' : 'Calculate risk screening'}</button><button type="button" className="secondary-btn" onClick={() => setPredictionForm(initialPrediction)}>Reset inputs</button></div>
        </form>
      </section>
      {predictionError && <div className="error-banner">{predictionError}</div>}
      {prediction && <section className="panel lifecycle-result"><div className="panel-title"><div><h3>{prediction.disaster_type} risk screening</h3><p>{prediction.location} · Retrieved {new Date(prediction.retrieved_at).toLocaleString()}</p></div><RiskBadge level={prediction.risk_level}/></div>
        <div className="lifecycle-score"><strong>{prediction.risk_score}</strong><span>/100 screening score</span></div>
        <div className="factor-list"><h4>Factors contributing to this score</h4>{Object.entries(prediction.factor_scores).map(([name, value]) => <div className="factor-row" key={name}><span>{name}</span><b>{value > 0 ? '+' : ''}{value}</b></div>)}</div>
        <div className="environment-grid">{Object.entries(prediction.environment).map(([key, value]) => <div key={key}><small>{key.replaceAll('_', ' ')}</small><b>{value ?? '—'}</b></div>)}</div>
        <h4>Preparedness recommendations</h4><ul className="recommendation-list">{prediction.recommendations.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="lifecycle-disclaimer">{prediction.notice}</p>
      </section>}
      <div className="info-banner">Earthquakes cannot currently be reliably predicted by this system. DisasterLens monitors published earthquake events instead of claiming to forecast them.</div>
    </>}

    {stage === 'during' && <>
      <section className="panel"><div className="panel-title"><div><h3>Live situation monitoring</h3><p>Weather and USGS earthquake feed for the coordinates entered in the Before stage.</p></div><button className="secondary-btn" onClick={loadMonitoring}><RefreshCw size={14}/> Refresh</button></div>
        {monitorError && <div className="error-banner">{monitorError}</div>}
        <div className="environment-grid">{[['Temperature', current.temperature_2m, '°C'], ['Rainfall', current.precipitation, 'mm'], ['Humidity', current.relative_humidity_2m, '%'], ['Wind speed', current.wind_speed_10m, 'km/h']].map(([label, value, unit]) => <div key={label}><small>{label}</small><b>{value ?? '—'} {value == null ? '' : unit}</b></div>)}</div>
        <p className="lifecycle-disclaimer">Weather source: Open-Meteo. Earthquake source: USGS. Feeds are informational and may not cover every local emergency.</p>
        <h4>Recent earthquakes worldwide (USGS · past 24 hours)</h4><div className="table-wrap"><table><thead><tr><th>Magnitude</th><th>Place</th><th>Depth (km)</th><th>Time</th></tr></thead><tbody>{(live?.earthquakes?.earthquakes || []).slice(0, 8).map(eq => <tr key={eq.id}><td>{eq.magnitude ?? '—'}</td><td>{eq.place || 'Unknown'}</td><td>{eq.depth_km ?? '—'}</td><td>{eq.time ? new Date(eq.time).toLocaleString() : '—'}</td></tr>)}{!live?.earthquakes?.earthquakes?.length && <tr><td colSpan="4" className="empty">No earthquake feed records loaded.</td></tr>}</tbody></table></div>
      </section>
      <section className="panel"><div className="panel-title"><div><h3>Report an active disaster</h3><p>Submit an incident so it appears in the incident registry for tracking.</p></div><AlertTriangle className="muted-icon"/></div>
        <form className="lifecycle-form" onSubmit={submitIncident}>
          <label>Incident title<input required value={incidentForm.title} onChange={e => setIncidentForm({ ...incidentForm, title: e.target.value })} placeholder="Flooding near bridge"/></label>
          <label>Disaster type<select value={incidentForm.disaster_type} onChange={e => setIncidentForm({ ...incidentForm, disaster_type: e.target.value })}>{['Flood', 'Fire', 'Landslide', 'Cyclone', 'Earthquake', 'Heatwave', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>Severity<select value={incidentForm.severity} onChange={e => setIncidentForm({ ...incidentForm, severity: e.target.value })}>{['Low', 'Moderate', 'High', 'Critical'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>Location<input required value={incidentForm.location} onChange={e => setIncidentForm({ ...incidentForm, location: e.target.value })}/></label>
          <label>Latitude<input required type="number" step="any" value={incidentForm.latitude} onChange={e => setIncidentForm({ ...incidentForm, latitude: e.target.value })}/></label>
          <label>Longitude<input required type="number" step="any" value={incidentForm.longitude} onChange={e => setIncidentForm({ ...incidentForm, longitude: e.target.value })}/></label>
          <label className="lifecycle-wide">Description<textarea rows="2" value={incidentForm.description} onChange={e => setIncidentForm({ ...incidentForm, description: e.target.value })}/></label>
          <label>Contact (optional)<input value={incidentForm.contact} onChange={e => setIncidentForm({ ...incidentForm, contact: e.target.value })}/></label>
          <div className="lifecycle-form-actions"><button className="primary-btn" disabled={saving}>{saving ? 'Saving…' : 'Submit incident report'}</button>{incidentMessage && <span className="form-message">{incidentMessage}</span>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-title"><div><h3>Active incident records</h3><p>{incidents.filter(x => x.status !== 'Resolved').length} unresolved records in the local database</p></div></div><div className="table-wrap"><table><thead><tr><th>Incident</th><th>Location</th><th>Severity</th><th>Status</th></tr></thead><tbody>{incidents.map(item => <tr key={item.id}><td>{item.title}</td><td>{item.location}</td><td><RiskBadge level={item.severity}/></td><td>{item.status}</td></tr>)}{!incidents.length && <tr><td colSpan="4" className="empty">No incidents reported yet.</td></tr>}</tbody></table></div></section>
    </>}

    {stage === 'after' && <>
      <section className="panel"><div className="panel-title"><div><h3>Post-disaster damage and recovery assessment</h3><p>Enter verified field information after an event and save it for recovery tracking.</p></div><ClipboardCheck className="muted-icon"/></div>
        <form className="lifecycle-form" onSubmit={submitRecovery}>
          <label>Link incident ID (optional)<input type="number" min="1" value={recoveryForm.incident_id} onChange={e => setRecoveryForm({ ...recoveryForm, incident_id: e.target.value })} placeholder="e.g. 3"/></label>
          <label>Location<input required value={recoveryForm.location} onChange={e => setRecoveryForm({ ...recoveryForm, location: e.target.value })}/></label>
          <label>Disaster type<select value={recoveryForm.disaster_type} onChange={e => setRecoveryForm({ ...recoveryForm, disaster_type: e.target.value })}>{['Flood', 'Fire', 'Landslide', 'Cyclone', 'Earthquake', 'Heatwave', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>People affected<input type="number" min="0" value={recoveryForm.people_affected} onChange={e => setRecoveryForm({ ...recoveryForm, people_affected: e.target.value })}/></label>
          <label>Houses damaged<input type="number" min="0" value={recoveryForm.houses_damaged} onChange={e => setRecoveryForm({ ...recoveryForm, houses_damaged: e.target.value })}/></label>
          <label>Relief / recovery status<select value={recoveryForm.relief_status} onChange={e => setRecoveryForm({ ...recoveryForm, relief_status: e.target.value })}>{['Assessment pending', 'Relief distributed', 'Temporary shelter arranged', 'Repair in progress', 'Recovery completed'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="lifecycle-wide">Infrastructure damage<textarea rows="2" value={recoveryForm.infrastructure_damage} onChange={e => setRecoveryForm({ ...recoveryForm, infrastructure_damage: e.target.value })} placeholder="Roads, bridges, schools, power, water supply…"/></label>
          <label className="lifecycle-wide">Recovery notes<textarea rows="3" value={recoveryForm.recovery_notes} onChange={e => setRecoveryForm({ ...recoveryForm, recovery_notes: e.target.value })} placeholder="Assessment source, relief needs, work completed and pending…"/></label>
          <div className="lifecycle-form-actions"><button className="primary-btn" disabled={saving}>{saving ? 'Saving…' : 'Save recovery assessment'}</button>{recoveryMessage && <span className="form-message">{recoveryMessage}</span>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-title"><div><h3>Recovery assessment history</h3><p>Saved post-disaster records</p></div><button className="secondary-btn" onClick={loadRecoveries}><RefreshCw size={14}/> Refresh</button></div><div className="table-wrap"><table><thead><tr><th>Location</th><th>Disaster</th><th>People affected</th><th>Houses damaged</th><th>Status</th><th>Recorded</th></tr></thead><tbody>{recoveries.map(item => <tr key={item.id}><td>{item.location}</td><td>{item.disaster_type}</td><td>{item.people_affected}</td><td>{item.houses_damaged}</td><td>{item.relief_status}</td><td>{item.created_at ? new Date(item.created_at).toLocaleDateString() : '—'}</td></tr>)}{!recoveries.length && <tr><td colSpan="6" className="empty">No recovery assessments saved yet.</td></tr>}</tbody></table></div></section>
    </>}
  </div>
}
