import { useEffect, useState } from 'react'
import { Download, FileText, Printer, RefreshCw } from 'lucide-react'
import { fetchRecoveryAssessments } from '../services/api'

function download(name, content, type='text/plain') {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click()
  URL.revokeObjectURL(url)
}
export default function DisasterReports({ summary, weather, risk, incidents=[], shelters=[], alerts=[] }) {
  const [recoveries, setRecoveries] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = async () => { setBusy(true); setError(''); try { const response = await fetchRecoveryAssessments(); setRecoveries(response.data || []) } catch (err) { setError(err.response?.data?.detail || 'Recovery records could not be loaded.') } finally { setBusy(false) } }
  useEffect(() => { load() }, [])
  const report = { generated_at: new Date().toISOString(), summary, current_weather: weather?.current || weather, risk, incidents, shelters, alerts, recovery_assessments: recoveries, data_note: 'This report contains records available in the DisasterLens prototype at generation time. Verify all information with authoritative sources.' }
  const exportJson = () => download(`DisasterLens-Report-${new Date().toISOString().slice(0,10)}.json`, JSON.stringify(report, null, 2), 'application/json')
  const exportIncidents = () => {
    const rows = [['ID','Title','Type','Severity','Status','Location','Latitude','Longitude','Created At'], ...incidents.map(x=>[x.id,x.title,x.disaster_type,x.severity,x.status,x.location,x.latitude,x.longitude,x.created_at])]
    const csv = rows.map(row=>row.map(value=>`"${String(value ?? '').replaceAll('"','""')}"`).join(',')).join('\n')
    download(`DisasterLens-Incidents-${new Date().toISOString().slice(0,10)}.csv`, csv, 'text/csv')
  }
  return <div className="page-content reports-page">
    <section className="panel route-intro"><div><span className="eyebrow">DOCUMENTATION & EXPORTS</span><h2>Disaster Reports</h2><p>Generate downloadable reports from data currently stored or retrieved by this project.</p></div><FileText size={34} className="muted-icon"/></section>
    {error && <div className="error-banner">{error}</div>}
    <section className="stat-grid reports-stats">
      {[['Incident records', incidents.length],['Shelter entries', shelters.length],['Alert entries', alerts.length],['Recovery assessments', recoveries.length]].map(([label,value])=><div className="stat-card" key={label}><div className="stat-head">{label}</div><div className="stat-value">{value}</div></div>)}
    </section>
    <section className="panel"><div className="panel-title"><div><h3>Export center</h3><p>Choose the format that matches your documentation needs.</p></div><button className="secondary-btn" onClick={load} disabled={busy}><RefreshCw size={14}/>{busy?'Loading…':'Refresh records'}</button></div>
      <div className="report-actions">
        <div className="report-action"><FileText size={22}/><div><b>Full project snapshot</b><p>JSON containing summary, current weather, risk response, incidents, shelters, alerts and recovery records.</p></div><button className="primary-btn" onClick={exportJson}><Download size={15}/> Download JSON</button></div>
        <div className="report-action"><FileText size={22}/><div><b>Incident register</b><p>CSV file containing the incident records currently returned by the backend.</p></div><button className="secondary-btn" onClick={exportIncidents}><Download size={15}/> Download CSV</button></div>
        <div className="report-action"><Printer size={22}/><div><b>Print dashboard report</b><p>Open the browser print dialog for a printable copy of this report page.</p></div><button className="secondary-btn" onClick={()=>window.print()}><Printer size={15}/> Print</button></div>
      </div>
    </section>
    <section className="panel"><div className="panel-title"><div><h3>Included data and limitations</h3><p>Report completeness depends on which APIs are connected and which records have been entered.</p></div></div><ul className="recommendation-list"><li>Weather and risk details are included only when the backend returned them successfully.</li><li>Incident and recovery records come from the local project database.</li><li>Shelters and alerts may contain prototype records; they are not official verified resources.</li><li>NASA FIRMS and USGS detections are not proof of a confirmed local emergency.</li></ul></section>
  </div>
}
