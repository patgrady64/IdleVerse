import { Link } from 'react-router-dom';
import { getWorldDiscovery } from '../engines/recommendation/worldDiscovery.js';
import { getRouteHref } from '../app/routeNavigation.js';
import VerseIcon from './VerseIcon.jsx';

export default function VerseDiscoveries({ favorites, recent, basePath = '/', day }) {
  const { featured, recommendations } = getWorldDiscovery({ favorites, recent }, day);
  return <section className="iv-discoveries" aria-label="Discover something new">
    <div className="iv-quick-heading"><div><p className="iv-kicker">A LITTLE CURIOSITY GOES A LONG WAY</p><h2>Discover something new</h2></div><p>World previews · Activities coming soon</p></div>
    <div className="iv-discovery-grid">
      <Link className={`iv-discovery-feature iv-${featured.color}`} to={getRouteHref(featured.id, basePath)} aria-label={`Explore daily discovery: ${featured.name}`}>
        <div className="iv-discovery-orbit" aria-hidden="true"><VerseIcon name={featured.icon} size={64} /></div>
        <span className="iv-discovery-label"><VerseIcon name="spark" size={15} /> DAILY DISCOVERY</span>
        <h3>{featured.name}</h3>
        <p>{featured.description}</p>
        <span className="iv-discovery-action">Explore world <VerseIcon name="arrow" size={17} /></span>
      </Link>
      <section className="iv-quick-panel iv-recommendations" aria-label="Recommended worlds">
        <div className="iv-quick-panel-head"><h3><VerseIcon name="orbit" size={19} /> Recommended for you</h3></div>
        <p className="iv-recommendation-intro">{favorites.length ? 'Inspired by your favorites and recent destinations.' : 'Discover a different corner of your universe.'}</p>
        <div className="iv-recommendation-list">{recommendations.map(({ world, reason }) => <Link key={world.id} className={`iv-shortcut iv-${world.color}`} to={getRouteHref(world.id, basePath)} aria-label={`Explore recommendation: ${world.name}`}>
          <span className="iv-shortcut-icon"><VerseIcon name={world.icon} size={20} /></span><span className="iv-shortcut-copy"><strong>{world.name}</strong><small>{reason}</small></span><VerseIcon name="arrow" size={16} />
        </Link>)}</div>
      </section>
    </div>
  </section>;
}
