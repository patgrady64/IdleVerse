import { Link } from 'react-router-dom';
import { worlds } from '../data/worlds.js';
import { getRouteHref } from '../app/routeNavigation.js';
import VerseIcon from './VerseIcon.jsx';

function WorldShortcuts({ ids, basePath, prefix }) {
  return <div className="iv-shortcut-list">{ids.map(id => {
    const world = worlds.find(item => item.id === id);
    if (!world) return null;
    return <Link className={`iv-shortcut iv-${world.color}`} key={id} to={getRouteHref(id, basePath)} aria-label={`${prefix} ${world.name}`}>
      <span className="iv-shortcut-icon"><VerseIcon name={world.icon} size={20} /></span>
      <span className="iv-shortcut-copy"><strong>{world.name}</strong><small>{world.category} · World page</small></span>
      <VerseIcon name="arrow" size={16} />
    </Link>;
  })}</div>;
}

export default function VerseQuickAccess({ favorites, recent, basePath, onClearRecent }) {
  return <section className="iv-quick-access" aria-label="Quick access">
    <div className="iv-quick-heading"><div><p className="iv-kicker">YOUR UNIVERSE, YOUR WAY</p><h2>Quick access</h2></div><p>Pick up your exploration.</p></div>
    <div className="iv-quick-grid">
      <section className="iv-quick-panel" aria-label="Favorite worlds">
        <div className="iv-quick-panel-head"><h3><VerseIcon name="star" size={19} /> Favorites</h3><span>{favorites.length} saved</span></div>
        {favorites.length ? <WorldShortcuts ids={favorites} basePath={basePath} prefix="Open favorite" /> : <p className="iv-quick-empty">Star a world below to keep it close at hand.</p>}
      </section>
      <section className="iv-quick-panel" aria-label="Recently visited worlds">
        <div className="iv-quick-panel-head"><h3><VerseIcon name="history" size={19} /> Recently visited</h3>{recent.length > 0 && <button type="button" className="iv-clear-recent" onClick={onClearRecent}>Clear history</button>}</div>
        {recent.length ? <WorldShortcuts ids={recent} basePath={basePath} prefix="Revisit" /> : <p className="iv-quick-empty">Open a world to begin your exploration. Your recent destinations will appear here.</p>}
      </section>
    </div>
  </section>;
}
