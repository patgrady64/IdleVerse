import { Link } from 'react-router-dom';
import { getRouteHref } from '../app/routeNavigation.js';
import { worlds } from '../data/worlds.js';
import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';

export default function VerseDashboardTools({ pins, basePath, onCustomize }) {
  return <div className="iv-dashboard-tools">
    <div className="iv-dashboard-tools-bar"><VerseButton variant="secondary" onClick={onCustomize}><VerseIcon name="menu" size={16} /> Customize dashboard</VerseButton></div>
    {pins.length > 0 && <section className="iv-pinned-worlds" aria-label="Pinned shortcuts">
      <h2>Pinned shortcuts</h2>
      <div className="iv-pinned-grid">{pins.map(id => {
        const world = worlds.find(item => item.id === id);
        return <Link key={id} className={`iv-pinned-link iv-${world.color}`} aria-label={`Open pinned ${world.name}`} to={getRouteHref(id, basePath)}><VerseIcon name={world.icon} size={20} /><span>{world.name}</span><VerseIcon name="arrow" size={15} /></Link>;
      })}</div>
    </section>}
  </div>;
}
