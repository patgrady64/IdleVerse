import { useRef, useState } from 'react';
import VerseButton from '../../components/VerseButton.jsx';
import VerseIcon from '../../components/VerseIcon.jsx';
import { activityCatalog } from '../../data/activityCatalog.js';
import { auditWebsiteCatalog } from '../../data/websites/catalogQuality.js';
import { websiteCatalog, filterWebsites } from '../../data/websites/websiteCatalog.js';
import { blockActivity, loadActivityRecommendation, rememberActivityLaunch, saveActivityRecommendation, toggleActivityLike, unblockActivity } from '../../data/activityRecommendation.js';

export default function WebsiteDirectory({ catalog = websiteCatalog }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('title');
  const [maxMinutes, setMaxMinutes] = useState(null);
  const [maxEnergy, setMaxEnergy] = useState('any');
  const [status, setStatus] = useState('all');
  const [review, setReview] = useState('all');
  const [view, setView] = useState('grid');
  const [showBlocked, setShowBlocked] = useState(false);
  const [preferences, setPreferences] = useState(loadActivityRecommendation);
  const [saved, setSaved] = useState(true);
  const [feedback, setFeedback] = useState('');
  const searchRef = useRef(null);
  const categories = [...new Set(catalog.map(site => site.category))].sort();
  const tags = [...new Set(catalog.flatMap(site => site.tags))].sort();
  // Custom catalogs are supported by the directory; only audit their corresponding activities.
  const quality = auditWebsiteCatalog(catalog, catalog === websiteCatalog ? activityCatalog : activityCatalog.filter(activity => catalog.some(site => site.id === activity.id)));
  const matches = filterWebsites(catalog, { query, category, tag, sort, blockedIds: preferences.blockedIds, showBlocked, maxMinutes, maxEnergy, status, review, likedIds: preferences.likedIds, launched: preferences.launched });
  const blockedCount = catalog.filter(site => preferences.blockedIds.includes(site.id)).length;
  function update(next, message) {
    setPreferences(next);
    setSaved(saveActivityRecommendation(next));
    if (message) setFeedback(message);
  }
  function resetFilters() { setQuery(''); setCategory('all'); setTag('all'); setSort('title'); setMaxMinutes(null); setMaxEnergy('any'); setStatus('all'); setReview('all'); setShowBlocked(false); }
  return <section className="iv-website-directory" aria-label="Website directory">
    <div className="iv-directory-heading"><div><p className="iv-kicker"><VerseIcon name="orbit" size={18} /> DISCOVER THE WEB</p><h3>Website directory</h3><p>Browse interesting destinations across IdleVerse. Every link opens in a new tab.</p></div><span className="iv-directory-total">{catalog.length} websites</span></div>
    <details className="iv-directory-quality">
      <summary>Catalog review and quality <span>{quality.pageChecked} of {quality.total} pages checked</span></summary>
      <div className="iv-directory-quality-body">
        <p className="iv-directory-note">Historical editorial page checks, not live website monitoring. Latest recorded check: {quality.latestReview ?? 'None'}.</p>
        <dl><div><dt>Page checks recorded</dt><dd>{quality.pageChecked}</dd></div><div><dt>Page checks pending</dt><dd>{quality.pending}</dd></div><div><dt>Advertising unknown</dt><dd>{quality.adsUnknown}</dd></div><div><dt>Access restrictions unknown</dt><dd>{quality.restrictionsUnknown}</dd></div><div><dt>License not assessed</dt><dd>{quality.licenseUnassessed}</dd></div><div><dt>Editorial rating not assigned</dt><dd>{quality.unrated}</dd></div></dl>
        <p className="iv-directory-note">Catalog consistency: {quality.issues.length === 0 ? 'No structural issues found' : `${quality.issues.length} structural issues found`}. This check does not establish website safety or functionality.</p>
      </div>
    </details>
    <div className="iv-directory-filters">
      <label className="iv-directory-search">Search websites<input ref={searchRef} type="search" value={query} placeholder="Search names, descriptions, tags…" onChange={event => setQuery(event.target.value)} /></label>
      <label>Website category<select value={category} onChange={event => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Website tag<select value={tag} onChange={event => setTag(event.target.value)}><option value="all">All tags</option>{tags.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Sort websites<select value={sort} onChange={event => setSort(event.target.value)}><option value="title">Name A–Z</option><option value="title-desc">Name Z–A</option><option value="time">Shortest suggested time</option><option value="relevance">Search relevance</option><option value="recent">Recently launched first</option></select></label>
      <label>Available time<select value={maxMinutes ?? 'any'} onChange={event => setMaxMinutes(event.target.value === 'any' ? null : Number(event.target.value))}><option value="any">Any time</option>{[5, 10, 15, 30, 60].map(minutes => <option key={minutes} value={minutes}>{minutes} minutes or less</option>)}</select></label>
      <label>Energy level<select value={maxEnergy} onChange={event => setMaxEnergy(event.target.value)}><option value="any">Any energy</option><option value="low">Low only</option><option value="medium">Low or medium</option><option value="high">Up to high</option></select></label>
      <label>Website activity<select value={status} onChange={event => setStatus(event.target.value)}><option value="all">All websites</option><option value="liked">Liked websites</option><option value="recent">Recently launched</option><option value="not-recent">Not in recent launch history</option></select></label>
      <label>Page review status<select value={review} onChange={event => setReview(event.target.value)}><option value="all">All review statuses</option><option value="checked">Page check recorded</option><option value="pending">Page check pending</option></select></label>
      <div className="iv-directory-filter-actions"><label><input type="checkbox" checked={showBlocked} onChange={event => setShowBlocked(event.target.checked)} /> Show blocked websites ({blockedCount})</label><VerseButton variant="ghost" onClick={resetFilters}>Reset directory filters</VerseButton></div>
    </div>
    <div className="iv-directory-results-bar"><p className="iv-directory-note" aria-live="polite">{matches.length} of {catalog.length} websites shown</p><div className="iv-directory-view" role="group" aria-label="Directory view"><VerseButton variant="secondary" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>Grid view</VerseButton><VerseButton variant="secondary" aria-pressed={view === 'list'} onClick={() => setView('list')}>List view</VerseButton></div></div>
    {status === 'recent' || status === 'not-recent' || sort === 'recent' ? <p className="iv-directory-note">Based on your last 50 launch clicks, not lifetime visits or confirmed page loads.</p> : null}
    {feedback && <p className="iv-directory-note" aria-live="polite">{feedback}</p>}
    {!saved && <p role="alert">Could not save changes. They apply while this page is open; shared preferences may not persist.</p>}
    {!matches.length ? <div className="iv-directory-empty"><VerseIcon name="search" size={32} /><h4>No websites match</h4><p>Try another search, reset filters or show blocked websites to restore one.</p><VerseButton variant="secondary" onClick={resetFilters}>Clear search and filters</VerseButton></div> : <div className="iv-directory-grid" data-view={view}>{matches.map(site => {
      const blocked = preferences.blockedIds.includes(site.id);
      const liked = preferences.likedIds.includes(site.id);
      return <article key={site.id} className="iv-directory-card" data-blocked={blocked}>
        <div className="iv-directory-card-top"><span><VerseIcon name="orbit" size={18} /> {site.category}</span><span>{site.minMinutes}+ min · {site.energy}</span></div>
        <h4>{site.title}</h4><p className="iv-directory-domain">{new URL(site.canonicalUrl).hostname}</p><p>{site.description}</p>
        <div className="iv-directory-tags">{site.tags.map(item => <button type="button" key={item} aria-label={`Filter by ${item}`} onClick={() => setTag(item)}>{item}</button>)}</div>
        <p className="iv-directory-review">{site.reviewedOn ? `Page checked ${site.reviewedOn}` : 'Page check pending'} · Link only</p>
        <div className="iv-directory-actions">{blocked ? <><span className="iv-directory-note">Blocked from roulette</span><VerseButton variant="secondary" aria-label={`Restore ${site.title}`} onClick={() => update(unblockActivity(preferences, site.id), `${site.title} restored to roulette.`)}>Restore</VerseButton></> : <>
          <a className="iv-button iv-button--primary" href={site.canonicalUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${site.title}`} onClick={() => update(rememberActivityLaunch(preferences, site.id))}>Open website <span aria-hidden="true">↗</span></a>
          <VerseButton variant="secondary" aria-label={`Like ${site.title}`} title={liked ? 'Remove like' : 'Like activity'} aria-pressed={liked} onClick={() => update(toggleActivityLike(preferences, site.id), liked ? `${site.title} removed from likes.` : `${site.title} liked.`)}><VerseIcon name="thumbs-up" size={17} /></VerseButton>
          <VerseButton variant="secondary" aria-label={`Block ${site.title}`} title="Never suggest again" onClick={() => { update(blockActivity(preferences, site.id), `${site.title} blocked from roulette.`); searchRef.current?.focus(); }}><VerseIcon name="thumbs-down" size={17} /></VerseButton>
        </>}</div>
      </article>;
    })}</div>}
    <p className="iv-directory-note">Page checks do not verify interactive functionality, advertising, account requirements or licensing. External websites may change without notice. Likes, blocks and launch clicks use the same local records as Universal Bored Button. No external sites are embedded.</p>
  </section>;
}
