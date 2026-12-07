import { Link } from 'react-router-dom';
import { getRouteHref } from '../app/routeNavigation.js';
import { activityRegistry } from '../data/activitySessions.js';
import VerseIcon from './VerseIcon.jsx';

export default function VerseContinue({ sessions, durable, basePath }) {
  const records = sessions.records;
  return <section className="iv-continue" aria-label="Continue where you left off">
    <div className="iv-quick-heading"><div><p className="iv-kicker">YOUR NEXT CHAPTER</p><h2>Continue where you left off</h2></div><p>{records.length ? `${records.length} unfinished ${records.length === 1 ? 'activity' : 'activities'}` : 'Ready when you are.'}</p></div>
    <div className="iv-quick-panel">
      {!durable && <p className="iv-save-warning" role="status">Browser storage is unavailable. New changes may be lost after refreshing.</p>}
      {records.length ? <div className="iv-continue-list">{records.map(record => {
        const definition = activityRegistry[record.id];
        return <Link key={record.id} className="iv-shortcut iv-orange iv-resume-link" to={getRouteHref(definition.worldId, basePath)} aria-label={`Resume ${definition.title}`}>
          <span className="iv-shortcut-icon"><VerseIcon name="pen" size={22} /></span>
          <span className="iv-shortcut-copy"><strong>{definition.title}</strong><small>The Workshop · {record.payload.text.length.toLocaleString()} characters · {durable ? 'Saved locally' : 'Current session'}</small></span>
          <span className="iv-resume-action">Resume <VerseIcon name="arrow" size={16} /></span>
        </Link>;
      })}</div> : <div className="iv-continue-empty"><span className="iv-shortcut-icon"><VerseIcon name="pen" size={23} /></span><div><h3>No unfinished activities yet</h3><p>Try the creative scratchpad in The Workshop. Your first draft will appear here automatically.</p></div><Link className="iv-button iv-button--secondary" to={getRouteHref('workshop', basePath)}>Start writing <VerseIcon name="arrow" size={15} /></Link></div>}
    </div>
  </section>;
}
