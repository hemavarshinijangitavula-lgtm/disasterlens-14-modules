import { useState } from 'react'
import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, Popup, useMap } from 'react-leaflet'
import { fetchDrivingRoute } from '../services/api'

const empty = { start_lat: '', start_lon: '', end_lat: '', end_lon: '' }
function FitRoute({ coordinates }) {
  const map = useMap()
  useEffect(() => { if (coordinates?.length > 1) map.fitBounds(coordinates, { padding: [28, 28] }) }, [coordinates, map])
  return null
}
export default function EvacuationRoutes() {
  const [form, setForm] = useState(empty)
  const [route, setRoute] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const change = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const submit = async event => {
    event.preventDefault(); setBusy(true); setError(''); setRoute(null)
    try {
      const params = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, Number(value)]))
      const response = await fetchDrivingRoute(params)
      setRoute(response.data)
    } catch (err) { setError(err.response?.data?.detail || err.message || 'Could not calculate a road route.') }
    finally { setBusy(false) }
  }
  const line = route?.coordinates || []
  const center = line.length ? line[Math.floor(line.length / 2)] : [20.5937, 78.9629]
  return <div className="page-content route-page">
    <section className="panel route-intro"><div><span className="eyebrow">RESPONSE COORDINATION</span><h2>Evacuation Route Planner</h2><p>Enter a starting point and destination to calculate a road route using the public OSRM routing service.</p></div><span className="panel-chip">LIVE ROUTE REQUEST</span></section>
    <section className="panel"><div className="panel-title"><div><h3>Route coordinates</h3><p>Use decimal latitude and longitude for both points.</p></div></div>
      <form className="lifecycle-form" onSubmit={submit}>
        <label>Start latitude<input required type="number" min="-90" max="90" step="any" value={form.start_lat} onChange={e=>change('start_lat',e.target.value)}/></label>
        <label>Start longitude<input required type="number" min="-180" max="180" step="any" value={form.start_lon} onChange={e=>change('start_lon',e.target.value)}/></label>
        <label>Destination latitude<input required type="number" min="-90" max="90" step="any" value={form.end_lat} onChange={e=>change('end_lat',e.target.value)}/></label>
        <label>Destination longitude<input required type="number" min="-180" max="180" step="any" value={form.end_lon} onChange={e=>change('end_lon',e.target.value)}/></label>
        <div className="lifecycle-form-actions"><button className="primary-btn" disabled={busy}>{busy ? 'Calculating route…' : 'Find road route'}</button><button type="button" className="secondary-btn" onClick={()=>{setForm(empty);setRoute(null);setError('')}}>Clear</button></div>
      </form>
    </section>
    {error && <div className="error-banner">{error}</div>}
    {route && <section className="route-metrics"><div className="stat-card"><div className="stat-head">Road distance</div><div className="stat-value">{route.distance_km} <small>km</small></div></div><div className="stat-card"><div className="stat-head">Estimated drive time</div><div className="stat-value">{route.duration_minutes} <small>min</small></div></div></section>}
    <section className="panel"><div className="panel-title"><div><h3>Route map</h3><p>{route ? 'Calculated road geometry' : 'The route will appear here after you submit valid coordinates.'}</p></div></div>
      <MapContainer center={center} zoom={route ? 10 : 5} className="map-view route-map"><FitRoute coordinates={line}/><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        {line.length > 1 && <><Polyline positions={line} pathOptions={{color:'#48a5ff',weight:5}}/><CircleMarker center={line[0]} radius={8} pathOptions={{color:'#48d6a0',fillOpacity:1}}><Popup>Start point</Popup></CircleMarker><CircleMarker center={line[line.length-1]} radius={8} pathOptions={{color:'#ff8b75',fillOpacity:1}}><Popup>Destination</Popup></CircleMarker></>}
      </MapContainer>
    </section>
    {route && <p className="lifecycle-disclaimer">{route.notice}</p>}
  </div>
}
