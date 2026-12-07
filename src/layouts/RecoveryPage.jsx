import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import VerseIcon from '../components/VerseIcon.jsx';
import VerseButton from '../components/VerseButton.jsx';
import { getRouteHref } from '../app/routeNavigation.js';
import { getRecoverySuggestions } from '../app/recoveryRoutes.js';

export default function RecoveryPage({ pathname, basePath, overviewHref, onSearch, onRetry }) {
  const headingId = useId();
  const headingRef = useRef(null);
  const failed = typeof onRetry === 'function';
  const suggestions = getRecoverySuggestions(pathname, basePath);

  useEffect(() => { headingRef.current?.focus(); }, []);

  return <section className="iv-recovery" aria-labelledby={headingId}>
    <div className="iv-recovery-hero">
      <div className="iv-recovery-art" aria-hidden="true">
        <svg viewBox="0 0 320 240" fill="none" focusable="false">
          <ellipse cx="160" cy="120" rx="137" ry="62" transform="rotate(-26 160 120)" stroke="currentColor" strokeOpacity=".4" />
          <circle cx="160" cy="120" r="83" stroke="currentColor" strokeOpacity=".15" strokeDasharray="3 8" />
          <circle cx="160" cy="120" r="62" fill="currentColor" fillOpacity=".07" stroke="currentColor" strokeOpacity=".4" />
          <path d="M100 127 Q153 166 221 115 M110 92 Q158 125 210 87" stroke="currentColor" strokeOpacity=".26" strokeWidth="2" />
          <circle cx="138" cy="96" r="12" fill="currentColor" fillOpacity=".13" />
          <circle cx="183" cy="142" r="18" fill="currentColor" fillOpacity=".09" />
          <path d="M251 38v22m-11-11h22M62 169v16m-8-8h16M278 155v10m-5-5h10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
          <circle cx="41" cy="63" r="2" fill="currentColor"/><circle cx="279" cy="93" r="2" fill="currentColor"/><circle cx="230" cy="211" r="2" fill="currentColor"/>
        </svg>
        <span>{failed ? 'SIGNAL LOST' : '404'}</span>
      </div>
      <div className="iv-recovery-copy">
        <p className="iv-kicker"><VerseIcon name="orbit" size={16} /> {failed ? 'TEMPORARY INTERRUPTION' : 'UNKNOWN COORDINATES · 404'}</p>
        <h2 id={headingId} ref={headingRef} tabIndex={-1} data-iv-page-heading>{failed ? 'Signal interrupted' : 'Lost in space'}</h2>
        <p>{failed ? 'This page encountered a problem. You can retry it or choose another world. Your saved appearance settings are unchanged. If a world still fails to load, refresh this page and try again.' : 'We couldn’t find that destination. Your next adventure is still out there.'}</p>
        <div className="iv-recovery-actions">
          {failed && <VerseButton variant="primary" onClick={onRetry}><VerseIcon name="spark" size={17} /> Try again</VerseButton>}
          <Link className={`iv-button iv-button--${failed ? 'secondary' : 'primary'}`} to={overviewHref}><VerseIcon name="home" size={17} /> Back to overview</Link>
          <VerseButton variant="secondary" onClick={onSearch}><VerseIcon name="search" size={17} /> Find a world</VerseButton>
        </div>
      </div>
    </div>
    <div className="iv-recovery-destinations">
      <p className="iv-kicker">YOUR JOURNEY CONTINUES</p>
      <h3>Suggested destinations</h3>
      <div className="iv-recovery-grid">
        {suggestions.map(world => <Link key={world.id} className={`iv-recovery-link iv-${world.color}`} to={getRouteHref(world.id, basePath)}>
          <span className="iv-recovery-icon"><VerseIcon name={world.icon} size={23} /></span><span><strong>{world.name}</strong><small>{world.category} · World page</small></span><VerseIcon name="arrow" size={18} />
        </Link>)}
      </div>
    </div>
  </section>;
}
