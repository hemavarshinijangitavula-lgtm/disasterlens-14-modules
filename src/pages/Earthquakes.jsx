import { useCallback, useEffect, useState } from 'react'
import { Activity, ExternalLink, RefreshCw } from 'lucide-react'
import { fetchEarthquakes } from '../services/api'
export default function Earthquakes() {
  const [period,setPeriod]=useState('day')
  const [data,setData]=useState(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const load=useCallback(async()=>{setLoading(true);setError('');try{const r=await fetchEarthquakes(period);setData(r.data)}catch(e){setError(e.response?.data?.detail||'Could not retrieve the live USGS earthquake feed. Check the backend and internet connection.')}finally{setLoading(false)}},[period])
  useEffect(()=>{load()},[load])
  useEffect(()=>{const t=window.setInterval(load,120000);return()=>window.clearInterval(t)},[load])
  const events=data?.earthquakes||[]
  return <div className="page-content">
    <section className="panel eq-hero"><div><span className="team-kicker"><Activity size={14}/> LIVE USGS FEED</span><h2>Earthquake monitoring</h2><p>Recent earthquake events retrieved from the USGS public GeoJSON feed.</p></div><button className="refresh-btn" onClick={load} disabled={loading}><RefreshCw size={15}/> Refresh</button></section>
    <section className="eq-toolbar panel"><div><b>{data?.count??'—'}</b><span> events returned</span></div><label>Time range <select value={period} onChange={e=>setPeriod(e.target.value)}><option value="hour">Past hour</option><option value="day">Past 24 hours</option><option value="week">Past 7 days</option><option value="month">Past 30 days</option></select></label></section>
    {error&&<div className="error-banner">{error}</div>}
    {loading&&!data&&<div className="panel empty">Loading live earthquake data…</div>}
    <section className="panel table-panel"><div className="panel-title"><div><h3>Latest earthquake events</h3><p>Source: USGS Earthquake Hazards Program · auto-refreshes every 2 minutes</p></div><span className="panel-chip">{data?.retrieved_at?new Date(data.retrieved_at).toLocaleTimeString():'Waiting for feed'}</span></div><div className="table-wrap"><table><thead><tr><th>Magnitude</th><th>Location</th><th>Depth (km)</th><th>Time</th><th>USGS details</th></tr></thead><tbody>{events.slice(0,100).map(event=><tr key={event.id}><td><strong className="eq-mag">{event.magnitude??'—'}</strong></td><td>{event.place||'Location unavailable'}</td><td>{event.depth_km??'—'}</td><td>{event.time?new Date(event.time).toLocaleString():'—'}</td><td>{event.url?<a href={event.url} target="_blank" rel="noreferrer">Open <ExternalLink size={12}/></a>:'—'}</td></tr>)}{!events.length&&!loading&&<tr><td colSpan="5" className="empty">No earthquake events returned for this period.</td></tr>}</tbody></table></div></section>
    <p className="muted">USGS event information can be revised. This feed is for awareness and academic monitoring, not a substitute for official emergency instructions.</p>
  </div>
}
