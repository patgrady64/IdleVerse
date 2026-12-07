import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import VerseIcon from '../components/VerseIcon.jsx';

export default function WorldPage({ world, overviewHref, activities, number, children }) {
  const headingId = useId();
  const headingRef = useRef(null);

  // Suspense can finish after the route-change effect has already run.
  // Do not pull keyboard focus out of a modal opened while loading.
  useEffect(() => {
    const heading = headingRef.current;
    if (!heading?.closest('.iv-root')?.querySelector('dialog[open]')) heading?.focus();
  }, []);
  return <section className={`iv-world-page iv-${world.color}`} aria-labelledby={headingId}>
    <Link className="iv-world-back" to={overviewHref}><VerseIcon name="arrow" size={17} /> Back to overview</Link>
    <div className="iv-world-banner">
      <div className="iv-world-banner-art" aria-hidden="true"><div className="iv-world-orbit" /><VerseIcon name={world.icon} size={112} /></div>
      <div className="iv-world-banner-copy">
        <p className="iv-kicker"><VerseIcon name={world.icon} size={18} /> {world.category.toUpperCase()} · WORLD {String(number).padStart(2, '0')}</p>
        <h2 id={headingId} ref={headingRef} tabIndex={-1} data-iv-page-heading>{world.name}</h2>
        <p>{world.description}</p>
        <span className="iv-world-status"><span /> In development</span>
      </div>
    </div>
    {children}
    <div className="iv-world-roadmap">
      <p className="iv-kicker">THE NEXT FRONTIER</p>
      <h3>What awaits you</h3>
      <p>{world.detail}</p>
      <div className="iv-world-activity-grid">
        {activities.map((name, index) => <article className="iv-world-activity" key={name}>
          <div className="iv-world-activity-index"><VerseIcon name={world.icon} size={24} /><span>{String(index + 1).padStart(2, '0')}</span></div>
          <h4>{name}</h4><p>Coming in a future update</p>
        </article>)}
      </div>
      <p className="iv-world-disclaimer">{children ? 'More activities are coming in future updates.' : 'This world has its own page now, but its games and tools are not available yet.'}</p>
    </div>
  </section>;
}
