import { useStorageScope } from '../../services/storage/StorageScope.jsx';
import { useId, useRef, useState } from 'react';
import VerseButton from '../../components/VerseButton.jsx';
import VerseWebsiteFavoriteButton from '../../components/VerseWebsiteFavoriteButton.jsx';
import VerseLikeButton from '../../components/VerseLikeButton.jsx';
import VerseIcon from '../../components/VerseIcon.jsx';
import { activityCatalog } from '../../data/activityCatalog.js';
import { auditWebsiteCatalog } from '../../data/websites/catalogQuality.js';
import { websiteCatalog, filterWebsites } from '../../data/websites/websiteCatalog.js';
import { blockActivity, loadActivityRecommendation, rememberActivityLaunch, saveActivityRecommendation, toggleActivityLike, toggleWebsiteFavorite, WEBSITE_FAVORITE_LIMIT, unblockActivity } from '../../data/activityRecommendation.js';

function DirectorySelect({ label, value, onChange, children, className = '' }) {
  return <label className={`iv-directory-field ${className}`}>
    <span className="iv-directory-field-label">{label}</span>
    <span className="iv-directory-select-wrap">
      <select value={value} onChange={onChange}>{children}</select>
      <VerseIcon name="chevron-down" size={15} />
    </span>
  </label>;
}

export default function WebsiteDirectory({ catalog = websiteCatalog, favoritesOnly = false, onBrowse }) {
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
  const { storage } = useStorageScope();
  const [preferences, setPreferences] = useState(() => loadActivityRecommendation(storage));
  const [saved, setSaved] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const searchRef = useRef(null);
  const searchId = useId();
  const advancedId = useId();
  const categories = [...new Set(catalog.map(site => site.category))].sort();
  const tags = [...new Set(catalog.flatMap(site => site.tags))].sort();
  // Custom catalogs are supported by the directory; only audit their corresponding activities.
  const quality = auditWebsiteCatalog(catalog, catalog === websiteCatalog ? activityCatalog : activityCatalog.filter(activity => catalog.some(site => site.id === activity.id)));
  const favoriteIds = preferences.websiteFavoriteIds ?? [];
  const visibleCatalog = favoritesOnly ? catalog.filter(site => favoriteIds.includes(site.id)) : catalog;
  const matches = filterWebsites(visibleCatalog, { query, category, tag, sort, blockedIds: preferences.blockedIds, showBlocked: favoritesOnly || showBlocked, maxMinutes, maxEnergy, status, review, likedIds: preferences.likedIds, launched: preferences.launched });
  const blockedCount = catalog.filter(site => preferences.blockedIds.includes(site.id)).length;
  const activeFilters = [
    category !== 'all' && { key: 'category', label: category, clear: () => setCategory('all') },
    tag !== 'all' && { key: 'tag', label: `Tag: ${tag}`, clear: () => setTag('all') },
    maxMinutes !== null && { key: 'time', label: `Up to ${maxMinutes} min`, clear: () => setMaxMinutes(null) },
    maxEnergy !== 'any' && { key: 'energy', label: { low: 'Low energy', medium: 'Low or medium energy', high: 'Up to high energy' }[maxEnergy], clear: () => setMaxEnergy('any') },
    status !== 'all' && { key: 'status', label: { liked: 'Liked websites', recent: 'Recently launched', 'not-recent': 'Not recently launched' }[status], clear: () => setStatus('all') },
    review !== 'all' && { key: 'review', label: review === 'checked' ? 'Page check recorded' : 'Page check pending', clear: () => setReview('all') },
    showBlocked && { key: 'blocked', label: 'Showing blocked websites', clear: () => setShowBlocked(false) },
  ].filter(Boolean);
  const advancedCount = activeFilters.filter(item => item.key !== 'category').length;
  const hasChanges = Boolean(query || activeFilters.length || sort !== 'title');
  function update(next, message) {
    setPreferences(next);
    setSaved(saveActivityRecommendation(next, storage));
    if (message) setFeedback(message);
  }
  function resetFilters() { setQuery(''); setCategory('all'); setTag('all'); setSort('title'); setMaxMinutes(null); setMaxEnergy('any'); setStatus('all'); setReview('all'); setShowBlocked(false); }
  return <section className="iv-website-directory" aria-label={favoritesOnly ? 'Saved websites' : 'Website directory'}>
    <div className="iv-directory-heading"><div><p className="iv-kicker"><VerseIcon name="orbit" size={18} /> DISCOVER THE WEB</p><h3>{favoritesOnly ? 'Your website favorites' : 'Website directory'}</h3><p>{favoritesOnly ? 'Your personal library. Saving a site does not change its recommendation weight or remove a block.' : 'Browse interesting destinations across IdleVerse. Every link opens in a new tab.'}</p></div><span className="iv-directory-total">{visibleCatalog.length} {favoritesOnly ? 'saved' : 'websites'}</span></div>
    {!favoritesOnly && <details className="iv-directory-quality">
      <summary>Catalog review and quality <span>{quality.pageChecked} of {quality.total} pages checked</span></summary>
      <div className="iv-directory-quality-body">
        <p className="iv-directory-note">Historical editorial page checks, not live website monitoring. Latest recorded check: {quality.latestReview ?? 'None'}.</p>
        <dl><div><dt>Page checks recorded</dt><dd>{quality.pageChecked}</dd></div><div><dt>Page checks pending</dt><dd>{quality.pending}</dd></div><div><dt>Advertising unknown</dt><dd>{quality.adsUnknown}</dd></div><div><dt>Access restrictions unknown</dt><dd>{quality.restrictionsUnknown}</dd></div><div><dt>License not assessed</dt><dd>{quality.licenseUnassessed}</dd></div><div><dt>Editorial rating not assigned</dt><dd>{quality.unrated}</dd></div></dl>
        <p className="iv-directory-note">Catalog consistency: {quality.issues.length === 0 ? 'No structural issues found' : `${quality.issues.length} structural issues found`}. This check does not establish website safety or functionality.</p>
      </div>
    </details>}
    <div className="iv-directory-filters">
      <div className="iv-directory-filter-main">
        <div className="iv-directory-search">
          <label className="iv-directory-field-label" htmlFor={searchId}>Search websites</label>
          <div className="iv-directory-search-box">
            <VerseIcon name="search" size={19} />
            <input id={searchId} ref={searchRef} type="search" value={query} placeholder="Search websites, topics, tags…" onChange={event => setQuery(event.target.value)} />
            {query && <button type="button" className="iv-directory-clear-search" aria-label="Clear website search" onClick={() => { setQuery(''); searchRef.current?.focus(); }}><VerseIcon name="close" size={16} /></button>}
          </div>
        </div>
        <DirectorySelect className="iv-directory-category" label="Website category" value={category} onChange={event => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</DirectorySelect>
        <button type="button" className="iv-directory-advanced-toggle" aria-expanded={advancedOpen} aria-controls={advancedId} onClick={() => setAdvancedOpen(value => !value)}>
          <VerseIcon name="sliders" size={18} /><span>Advanced filters</span>{advancedCount > 0 && <span className="iv-directory-filter-count" aria-label={`${advancedCount} active advanced filters`}>{advancedCount}</span>}<VerseIcon name="chevron-down" size={14} />
        </button>
      </div>
      <div id={advancedId} className="iv-directory-advanced" hidden={!advancedOpen}>
        <div className="iv-directory-advanced-fields">
          <DirectorySelect label="Website tag" value={tag} onChange={event => setTag(event.target.value)}><option value="all">All tags</option>{tags.map(item => <option key={item}>{item}</option>)}</DirectorySelect>
          <DirectorySelect label="Available time" value={maxMinutes ?? 'any'} onChange={event => setMaxMinutes(event.target.value === 'any' ? null : Number(event.target.value))}><option value="any">Any time</option>{[5, 10, 15, 30, 60].map(minutes => <option key={minutes} value={minutes}>{minutes} minutes or less</option>)}</DirectorySelect>
          <DirectorySelect label="Energy level" value={maxEnergy} onChange={event => setMaxEnergy(event.target.value)}><option value="any">Any energy</option><option value="low">Low only</option><option value="medium">Low or medium</option><option value="high">Up to high</option></DirectorySelect>
          <DirectorySelect label="Website activity" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All websites</option><option value="liked">Liked websites</option><option value="recent">Recently launched</option><option value="not-recent">Not in recent launch history</option></DirectorySelect>
          <DirectorySelect label="Page review status" value={review} onChange={event => setReview(event.target.value)}><option value="all">All review statuses</option><option value="checked">Page check recorded</option><option value="pending">Page check pending</option></DirectorySelect>
        </div>
        {!favoritesOnly && <label className="iv-directory-blocked-toggle"><input type="checkbox" checked={showBlocked} onChange={event => setShowBlocked(event.target.checked)} /><span>Show blocked websites ({blockedCount})</span></label>}
      </div>
      {hasChanges && <div className="iv-directory-filter-summary">
        <div className="iv-directory-active-filters" role="group" aria-label="Active website filters">
          {activeFilters.map(item => <button type="button" key={item.key} aria-label={`Remove filter: ${item.label}`} onClick={() => { item.clear(); searchRef.current?.focus(); }}><span>{item.label}</span><VerseIcon name="close" size={13} /></button>)}
          {!activeFilters.length && <span className="iv-directory-note">{query ? 'Search active' : 'Custom sort'}</span>}
        </div>
        <button className="iv-directory-reset" type="button" onClick={() => { resetFilters(); searchRef.current?.focus(); }}>Reset directory filters</button>
      </div>}
    </div>
    <div className="iv-directory-results-bar">
      <p className="iv-directory-note" aria-live="polite"><strong>{matches.length}</strong> of {visibleCatalog.length} websites shown</p>
      <div className="iv-directory-result-controls">
        <DirectorySelect className="iv-directory-sort" label="Sort websites" value={sort} onChange={event => setSort(event.target.value)}><option value="title">Name A–Z</option><option value="title-desc">Name Z–A</option><option value="time">Shortest suggested time</option><option value="relevance">Search relevance</option><option value="recent">Recently launched first</option></DirectorySelect>
        <div className="iv-directory-view" role="group" aria-label="Directory view">
          <button type="button" aria-label="Grid view" title="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><VerseIcon name="grid" size={18} /></button>
          <button type="button" aria-label="List view" title="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><VerseIcon name="list" size={18} /></button>
        </div>
      </div>
    </div>
    {status === 'recent' || status === 'not-recent' || sort === 'recent' ? <p className="iv-directory-note">Based on your last 50 launch clicks, not lifetime visits or confirmed page loads.</p> : null}
    {feedback && <p className="iv-directory-note" aria-live="polite">{feedback}</p>}
    {!saved && <p role="alert">Could not save changes. They apply while this page is open; shared preferences may not persist.</p>}
    {!matches.length ? <div className="iv-directory-empty"><VerseIcon name="search" size={32} /><h4>{favoritesOnly && !visibleCatalog.length ? 'No saved websites yet' : 'No websites match'}</h4><p>{favoritesOnly && !visibleCatalog.length ? 'Save a website from the directory or roulette using its star button.' : 'Try another search or reset filters.'}</p>{favoritesOnly && !visibleCatalog.length && onBrowse ? <VerseButton variant="secondary" onClick={onBrowse}>Browse websites</VerseButton> : <VerseButton variant="secondary" onClick={resetFilters}>Clear search and filters</VerseButton>}</div> : <div className="iv-directory-grid" data-view={view}>{matches.map(site => {
      const blocked = preferences.blockedIds.includes(site.id);
      const liked = preferences.likedIds.includes(site.id);
      return <article key={site.id} className="iv-directory-card" data-blocked={blocked}>
        <div className="iv-directory-card-top"><span><VerseIcon name="orbit" size={18} /> {site.category}</span><span>{site.minMinutes}+ min · {site.energy}</span></div>
        <h4>{site.title}</h4><p className="iv-directory-domain">{new URL(site.canonicalUrl).hostname}</p><p>{site.description}</p>
        <div className="iv-directory-tags">{site.tags.map(item => <button type="button" key={item} aria-label={`Filter by ${item}`} onClick={() => setTag(item)}>{item}</button>)}</div>
        <p className="iv-directory-review">{site.reviewedOn ? `Page checked ${site.reviewedOn}` : 'Page check pending'} · Link only</p>
        <div className="iv-directory-actions">{blocked ? <><span className="iv-directory-note">Blocked from roulette</span><VerseButton variant="secondary" aria-label={`Restore ${site.title}`} onClick={() => update(unblockActivity(preferences, site.id), `${site.title} restored to roulette.`)}>Restore</VerseButton></> : <>
          <a className="iv-button iv-button--primary" href={site.canonicalUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${site.title}`} onClick={() => update(rememberActivityLaunch(preferences, site.id))}>Open website <span aria-hidden="true">↗</span></a>
          <VerseLikeButton liked={liked} label={`Like ${site.title}`} onClick={() => update(toggleActivityLike(preferences, site.id), liked ? `${site.title} removed from likes.` : `${site.title} liked.`)} />
          <VerseButton variant="secondary" aria-label={`Block ${site.title}`} title="Never suggest again" onClick={() => { update(blockActivity(preferences, site.id), `${site.title} blocked from roulette.`); searchRef.current?.focus(); }}><VerseIcon name="thumbs-down" size={17} /></VerseButton>
        </>}<VerseWebsiteFavoriteButton title={site.title} favorite={favoriteIds.includes(site.id)} disabled={!favoriteIds.includes(site.id) && favoriteIds.length >= WEBSITE_FAVORITE_LIMIT} onClick={() => { update(toggleWebsiteFavorite(preferences, site.id, catalog), favoriteIds.includes(site.id) ? `${site.title} removed from favorites.` : `${site.title} saved to favorites.`); if (favoritesOnly) searchRef.current?.focus(); }}/></div>
      </article>;
    })}</div>}
    <p className="iv-directory-note">Page checks do not verify interactive functionality, advertising, account requirements or licensing. External websites may change without notice. Likes, blocks and launch clicks use the same local records as Universal Bored Button. No external sites are embedded.</p>
  </section>;
}
