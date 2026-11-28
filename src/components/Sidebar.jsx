import { LayoutDashboard, Map, CloudSun, Siren, ClipboardList, Tent, ChartNoAxesCombined, ShieldAlert, Flame, Users, Activity, BrainCircuit, Route, ClipboardCheck, FileText } from 'lucide-react'

const nav = [
  ['Overview', LayoutDashboard], ['Disaster Map', Map], ['Weather', CloudSun],
  ['Fire Hotspots', Flame], ['Earthquakes', Activity], ['Risk Prediction', BrainCircuit],
  ['Incidents', ClipboardList], ['Alerts', Siren], ['Shelters & Rescue', Tent],
  ['Evacuation Routes', Route], ['Damage Assessment & Recovery', ClipboardCheck],
  ['Analytics & Reports', ChartNoAxesCombined], ['Disaster Reports', FileText], ['Team & About', Users]
]

export default function Sidebar({ page, setPage, apiStatus = 'unknown' }) {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><ShieldAlert size={22}/></div><div><strong>DisasterLens</strong><small>AI INTELLIGENCE</small></div></div>
    <div className="nav-caption">WORKSPACE · 14 MODULES</div>
    <nav>{nav.map(([label, Icon]) => <button key={label} className={`nav-link ${page === label ? 'selected' : ''}`} onClick={() => setPage(label)}><Icon size={18}/><span>{label}</span></button>)}</nav>
    <div className="sidebar-foot"><div className={`online-dot ${apiStatus === 'disconnected' ? 'offline-dot' : ''}`}/> API STATUS <b className={apiStatus === 'disconnected' ? 'api-offline' : ''}>{apiStatus.toUpperCase()}</b><p>Student prototype · v1.2</p></div>
  </aside>
}
