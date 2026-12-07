import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import VerseDialog from './VerseDialog.jsx';
import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';
import { activityCatalog } from '../data/activityCatalog.js';
import { activityCategories, defaultActivityFilters, filterActivities, loadActivityFilters, normalizeActivityFilters, saveActivityFilters, timeOptions } from '../data/activityFilters.js';
import { chooseActivity } from '../engines/recommendation/chooseActivity.js';
import { blockActivity, excludeBlockedActivities, loadActivityRecommendation, rememberRecommendation, saveActivityRecommendation, unblockActivity } from '../data/activityRecommendation.js';
import { getRouteHref } from '../app/routeNavigation.js';

export default function VerseActivityTrial({ basePath = '/', onClose, catalog = activityCatalog, random = Math.random, favoriteWorlds = [] }) {
  const [filters, setFilters] = useState(loadActivityFilters);
  const [selection, setSelection] = useState(() => {
    const preferences = loadActivityRecommendation();
    const selected = chooseActivity({ catalog: filterActivities(catalog, filters), previousId: preferences.recent[0], random, ...preferences, favoriteWorlds, referenceCatalog: catalog });
    return { selected, preferences: rememberRecommendation(preferences, selected?.id) };
  });
  const { selected, preferences } = selection;
  const [recommendationSaved, setRecommendationSaved] = useState(true);
  useEffect(() => { setRecommendationSaved(saveActivityRecommendation(preferences)); }, [preferences]);
  const [saved, setSaved] = useState(true);
  const [showBlocked, setShowBlocked] = useState(false);
  const [feedback, setFeedback] = useState('');
  const blockedToggle = useRef(null);
  const allowed = excludeBlockedActivities(catalog, preferences.blockedIds);
  const eligible = filterActivities(allowed, filters);
  const current = eligible.find(activity => activity.id === selected?.id) ?? null;
  const external = current?.launch.kind === 'external';

  function pick(pool, mode = preferences.mode, nextPreferences = preferences) {
    const next = chooseActivity({ catalog: pool, previousId: current?.id ?? nextPreferences.recent[0], random, ...nextPreferences, mode, favoriteWorlds, referenceCatalog: catalog });
    setSelection({ selected: next, preferences: rememberRecommendation(nextPreferences, next?.id) });
    return next;
  }
  function dislikeCurrent() {
    if (!current) return;
    const nextPreferences = blockActivity(preferences, current.id);
    const next = pick(eligible, preferences.mode, nextPreferences);
    setFeedback(`${current.title} blocked from roulette.`);
    if (!next) { setShowBlocked(true); blockedToggle.current?.focus(); }
  }
  function restoreActivity(id) {
    const nextPreferences = unblockActivity(preferences, id);
    setFeedback(`${catalog.find(activity => activity.id === id)?.title ?? id} is eligible for roulette again.`);
    if (current) setSelection({ selected, preferences: nextPreferences });
    else pick(filterActivities(catalog, filters), preferences.mode, nextPreferences);
    // Keep focus on a stable control when the restore button disappears.
    blockedToggle.current?.focus();
  }
  function changeRecommendation(patch) {
    setSelection({ selected, preferences: { ...preferences, ...patch } });
  }
  function changeFilters(next, reroll = false) {
    const normalized = normalizeActivityFilters(next);
    const pool = filterActivities(allowed, normalized);
    setFilters(normalized);
    setSaved(saveActivityFilters(normalized));
    if (reroll || !pool.some(activity => activity.id === current?.id)) pick(pool, reroll ? 'random' : preferences.mode);
  }
  function toggleCategory(category, checked) {
    changeFilters({ ...filters, categories: checked ? [...filters.categories, category] : filters.categories.filter(item => item !== category) });
  }
  const actions = <>
    {current && <VerseButton variant="secondary" disabled={eligible.length < 2} onClick={() => pick(eligible)}><VerseIcon name="shuffle" size={17} /> Try another</VerseButton>}
    {current && (external ? <a className="iv-button iv-button--primary iv-activity-launch" href={current.launch.url} target="_blank" rel="noopener noreferrer">Open website <span aria-hidden="true">↗</span></a> : <Link className="iv-button iv-button--primary iv-activity-launch" to={getRouteHref(current.launch.worldId, basePath)} onClick={onClose}>Start activity <VerseIcon name="arrow" size={17} /></Link>)}
    {!current && <VerseButton variant="secondary" onClick={onClose}>Close</VerseButton>}
  </>;
  return <VerseDialog title="Try an activity" description="Find something to do that fits your time, energy and interests." actions={actions} onClose={onClose}>
    <div className="iv-activity-filters">
      <div className="iv-activity-filter-grid">
        <label>Available time<select data-iv-initial-focus value={filters.maxMinutes ?? 'any'} onChange={event => changeFilters({ ...filters, maxMinutes: event.target.value === 'any' ? null : Number(event.target.value) })}>{timeOptions.map(minutes => <option key={minutes ?? 'any'} value={minutes ?? 'any'}>{minutes === null ? 'Unlimited' : minutes === 60 ? '1 hour' : `${minutes} minutes`}</option>)}</select></label>
        <label>Energy level<select value={filters.maxEnergy} onChange={event => changeFilters({ ...filters, maxEnergy: event.target.value })}><option value="any">Any energy</option><option value="low">Low</option><option value="medium">Medium or less</option><option value="high">High or less</option></select></label>
      </div>
      <fieldset><legend>Activity categories</legend><div className="iv-activity-categories">{activityCategories.map(category => <label key={category}><input type="checkbox" checked={filters.categories.includes(category)} onChange={event => toggleCategory(category, event.target.checked)} /> {category}</label>)}</div></fieldset>
      <label>Destination<select value={filters.destination} onChange={event => changeFilters({ ...filters, destination: event.target.value })}><option value="any">Anywhere</option><option value="internal">Inside IdleVerse</option><option value="external">External websites</option></select></label>
      <div className="iv-activity-recommendation">
        <label>Selection mode<select value={preferences.mode} onChange={event => changeRecommendation({ mode: event.target.value })}><option value="smart">Smart roulette</option><option value="random">Random roulette</option></select></label>
        <label className="iv-activity-favorite-option"><input type="checkbox" checked={preferences.useFavorites} disabled={preferences.mode === 'random'} onChange={event => changeRecommendation({ useFavorites: event.target.checked })} /> Prioritize favorite worlds and categories</label>
        <p className="iv-activity-external">{preferences.mode === 'smart' ? 'Smart mode favors less recently suggested activities and balances categories.' : 'Random mode gives every matching alternative an equal chance.'} Changes apply to the next selection. Both modes avoid immediate repeats when possible.</p>
        <p className="iv-activity-external">The last 50 suggestions are saved locally for Smart mode, not counted as completed activities.</p>
        {!recommendationSaved && <p role="alert" className="iv-activity-external">Recommendation preferences could not be saved.</p>}
      </div>
      <div className="iv-activity-filter-actions"><VerseButton variant="ghost" onClick={() => changeFilters(defaultActivityFilters)}>Reset filters</VerseButton><VerseButton variant="secondary" onClick={() => changeFilters(defaultActivityFilters, true)}><VerseIcon name="shuffle" size={15} /> Surprise me</VerseButton></div>
      <p className="iv-activity-external">Time and energy are suggested minimums. Surprise me clears filters and makes one random selection without changing your selection mode. Blocked activities are never eligible.</p>
      {!saved && <p className="iv-activity-external" role="alert">Filters could not be saved. They will apply while this dialog is open.</p>}
    </div>
    <p className="iv-activity-match" aria-live="polite">{eligible.length} of {catalog.length} matching {catalog.length === 1 ? 'activity' : 'activities'}</p>
    {current ? <div className="iv-activity-preview">
      <div className="iv-activity-reveal" key={current.id} aria-live="polite">
      <div className="iv-roulette-orbit" aria-hidden="true"><span /><span /><VerseIcon name="spark" size={32} /></div>
      <p className="iv-activity-kicker"><VerseIcon name={external ? 'orbit' : 'pen'} size={18} /> {external ? 'External destination' : 'Inside IdleVerse'}</p>
      <h3>{current.title}</h3>
      <p>{current.description}</p>
      <div className="iv-activity-tags"><span>{current.category}</span><span>Try for {current.minMinutes}+ min</span><span>{current.energy} energy</span></div>
      {external && <p className="iv-activity-external">Opens {new URL(current.launch.url).hostname} in a new tab. External sites have their own content, privacy practices and availability.</p>}
      </div>
      <VerseButton className="iv-activity-dislike" variant="secondary" onClick={dislikeCurrent}><VerseIcon name="thumbs-down" size={17} /> Not interested · Never suggest again</VerseButton>
    </div> : <p role="status">{!catalog.length ? 'No activities are available yet. Return to your worlds to explore.' : !allowed.length ? 'All activities are blocked. Restore an activity below to use roulette again.' : 'No activities match your filters. Change the filters or choose Surprise me. Blocked activities will remain excluded.'}</p>}
    <div className="iv-activity-blocklist">
      <VerseButton ref={blockedToggle} variant="ghost" aria-expanded={showBlocked} onClick={() => setShowBlocked(value => !value)}>Blocked activities ({preferences.blockedIds.length}) <VerseIcon name="chevron" size={15} /></VerseButton>
      {showBlocked && <div className="iv-activity-blocklist-body">
        <p className="iv-activity-external">Excluded from Smart roulette, Random roulette and Surprise me until restored.</p>
        {preferences.blockedIds.length ? <ul>{preferences.blockedIds.map(id => {
          const title = catalog.find(activity => activity.id === id)?.title ?? id;
          return <li key={id}><span>{title}</span><VerseButton variant="secondary" aria-label={`Restore ${title}`} onClick={() => restoreActivity(id)}>Restore</VerseButton></li>;
        })}</ul> : <p className="iv-activity-external">No blocked activities.</p>}
      </div>}
      {feedback && <p className="iv-activity-feedback" aria-live="polite">{feedback}</p>}
    </div>
    <p className="iv-activity-external">{catalog.length} starter activities · Your filters are saved locally when storage is available.</p>
  </VerseDialog>;
}
