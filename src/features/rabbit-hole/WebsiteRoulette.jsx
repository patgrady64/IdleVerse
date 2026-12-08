import { useState } from 'react';
import VerseButton from '../../components/VerseButton.jsx';
import VerseIcon from '../../components/VerseIcon.jsx';
import VerseLikeButton from '../../components/VerseLikeButton.jsx';
import { activityCatalog } from '../../data/activityCatalog.js';
import { websiteCatalog } from '../../data/websites/websiteCatalog.js';
import { blockActivity, DEFAULT_WEBSITE_PREFERENCES, excludeBlockedActivities, loadActivityRecommendation, normalizeActivityRecommendation, normalizeWebsitePreferences, rememberActivityLaunch, rememberRecommendation, saveActivityRecommendation, toggleActivityLike } from '../../data/activityRecommendation.js';
import { readWorldActivity } from '../../data/worldActivity.js';
import { chooseWebsite } from '../../engines/recommendation/chooseWebsite.js';
import { useStorageScope } from '../../services/storage/StorageScope.jsx';

const websiteIds = new Set(websiteCatalog.map(site => site.id));
const websites = activityCatalog.filter(activity => activity.launch.kind === 'external' && websiteIds.has(activity.id));

export default function WebsiteRoulette({ catalog = websites, random = Math.random }) {
  const { storage } = useStorageScope();
  const [preferences, setPreferences] = useState(() => loadActivityRecommendation(storage));
  const [category, setCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [saved, setSaved] = useState(true);
  const websitePreferences = normalizeWebsitePreferences(preferences.websitePreferences);
  const isRandom = preferences.mode === 'random';
  const hasCustomPreferences = Object.keys(DEFAULT_WEBSITE_PREFERENCES).some(key => websitePreferences[key] !== DEFAULT_WEBSITE_PREFERENCES[key]);
  const available = catalog.filter(activity => activity.launch.kind === 'external');
  const categories = [...new Set(available.map(activity => activity.category))].sort();
  const allowed = excludeBlockedActivities(available, preferences.blockedIds);
  const pool = allowed.filter(activity => category === 'all' || activity.category === category);
  const current = pool.find(activity => activity.id === selectedId);
  const blockedCount = available.length - allowed.length;
  const recentWebsites = ids => ids.map(id => available.find(site => site.id === id)).filter(Boolean).slice(0, 5);

  function commit(next) {
    setPreferences(next);
    setSaved(saveActivityRecommendation(next, storage));
  }
  function updateWebsitePreferences(patch) {
    commit(normalizeActivityRecommendation({ ...preferences, websitePreferences: { ...websitePreferences, ...patch } }));
  }
  function draw(next = preferences, previousId = current?.id ?? next.recent[0]) {
    const result = chooseWebsite({ catalog: pool, ...next, previousId, random, favoriteWorlds: readWorldActivity(storage).favorites });
    setSelectedId(result?.id ?? null);
    commit(rememberRecommendation(next, result?.id));
  }
  function blockCurrent() {
    if (!current) return;
    const next = blockActivity(preferences, current.id);
    setFeedback(`${current.title} blocked from all IdleVerse roulette.`);
    draw(next, current.id);
  }
  function history(ids, label) {
    const entries = recentWebsites(ids);
    return <section aria-label={label}><h4>{label}</h4>{entries.length ? <ol>{entries.map((site, index) => <li key={`${site.id}-${index}`}><span>{site.title}</span>{preferences.blockedIds.includes(site.id) && <small>Blocked</small>}</li>)}</ol> : <p>No website entries yet.</p>}</section>;
  }

  return <section className="iv-website-roulette" aria-label="Website roulette">
    <div className="iv-web-roll-heading"><div><p className="iv-kicker"><VerseIcon name="shuffle" size={17}/> THE NEXT DISCOVERY</p><h3>Website roulette</h3><p>Skip the search. Let IdleVerse find a website for you.</p></div><span className="iv-web-roll-count" aria-live="polite">{pool.length} eligible / {available.length}</span></div>
    <div className="iv-web-roll-body">
      <div className="iv-web-roll-controls">
        <div className="iv-web-roll-mode" role="group" aria-label="Website selection mode">
          {['smart', 'random'].map(mode => <VerseButton key={mode} aria-pressed={preferences.mode === mode} onClick={() => commit({ ...preferences, mode })}><VerseIcon name={mode === 'smart' ? 'spark' : 'shuffle'} size={17}/>{mode === 'smart' ? 'Smart' : 'Random'}</VerseButton>)}
        </div>
        <p className="iv-web-roll-note">{preferences.mode === 'smart' ? 'Uses your discovery preferences to rank eligible websites.' : 'Equal chance for each eligible alternative.'} Both modes avoid immediate repeats when possible.</p>
        <label className="iv-directory-field"><span className="iv-directory-field-label">Roulette category</span><span className="iv-directory-select-wrap"><select value={category} onChange={event => { setCategory(event.target.value); setSelectedId(null); setFeedback(''); }}><option value="all">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select><VerseIcon name="chevron-down" size={15}/></span></label>
        <details className="iv-web-roll-preferences">
          <summary><VerseIcon name="sliders" size={16}/> Smart preferences {hasCustomPreferences && <span className="iv-web-roll-custom">Custom</span>}</summary>
          {isRandom && <p className="iv-web-roll-note">Saved preferences are inactive in Random mode.</p>}
          <fieldset disabled={isRandom} className="iv-web-roll-preference-fields">
            <legend className="iv-web-roll-note">Adjust discovery weighting</legend>
            <label className="iv-directory-field"><span className="iv-directory-field-label">Recency strength</span><span className="iv-directory-select-wrap"><select value={websitePreferences.recency} onChange={event => updateWebsitePreferences({ recency: event.target.value })}><option value="off">Off</option><option value="balanced">Balanced (default)</option><option value="strong">Strong</option></select><VerseIcon name="chevron-down" size={15}/></span></label>
            <p className="iv-web-roll-note">Strong emphasizes less recently suggested and launched sites. Off removes those weights, not immediate-repeat protection.</p>
            <label className="iv-web-roll-option"><input type="checkbox" checked={websitePreferences.favorLikes} onChange={event => updateWebsitePreferences({ favorLikes: event.target.checked })}/><span><strong>Boost liked websites</strong><small>Give liked sites double weight.</small></span></label>
            <label className="iv-web-roll-option"><input type="checkbox" checked={websitePreferences.diversify} onChange={event => updateWebsitePreferences({ diversify: event.target.checked })}/><span><strong>Increase website variety</strong><small>Reduce repeated categories and hostnames.</small></span></label>
            <VerseButton variant="secondary" disabled={!hasCustomPreferences} onClick={() => updateWebsitePreferences(DEFAULT_WEBSITE_PREFERENCES)}>Restore Smart defaults</VerseButton>
          </fieldset>
        </details>
        <p className="iv-web-roll-note">{blockedCount} blocked. Restore excluded websites in the directory's advanced filters.</p>
        <VerseButton className="iv-web-roll-spin" variant="primary" disabled={!pool.length || (!!current && pool.length === 1)} onClick={() => { setFeedback(''); draw(); }}><VerseIcon name="shuffle" size={20}/>{current ? 'Find another website' : 'Find a website'}</VerseButton>
      </div>
      <div className="iv-web-roll-result" aria-live="polite">
        {current ? <><div className="iv-activity-reveal" key={current.id}><div className="iv-roulette-orbit" aria-hidden="true"><span/><span/><VerseIcon name="spark" size={32}/></div><p className="iv-kicker">{current.category.toUpperCase()} · EXTERNAL WEBSITE</p><h4>{current.title}</h4><p>{current.description}</p><div className="iv-activity-tags"><span>{current.minMinutes}+ min</span><span>{current.energy} energy</span><span>{new URL(current.launch.url).hostname}</span></div></div><div className="iv-web-roll-actions"><a className="iv-button iv-button--primary" href={current.launch.url} target="_blank" rel="noopener noreferrer" onClick={() => commit(rememberActivityLaunch(preferences, current.id))}>Open website <span aria-hidden="true">↗</span></a><VerseLikeButton liked={preferences.likedIds.includes(current.id)} onClick={() => commit(toggleActivityLike(preferences, current.id))}/><VerseButton variant="secondary" onClick={blockCurrent}><VerseIcon name="thumbs-down" size={17}/> Never suggest</VerseButton></div>{pool.length === 1 && <p className="iv-web-roll-note">Only one eligible website. Change category or restore a blocked website for more variety.</p>}</> : <div className="iv-web-roll-empty"><div className="iv-roulette-orbit" aria-hidden="true"><span/><span/><VerseIcon name="orbit" size={36}/></div><h4>{!allowed.length ? 'No eligible websites' : !pool.length ? 'No websites in this category' : 'Ready for a discovery?'}</h4><p>{!allowed.length ? 'Restore a blocked website in the directory to continue.' : !pool.length ? 'Choose another category.' : 'Choose a category and select Find a website to reveal your next destination.'}</p></div>}
      </div>
    </div>
    {feedback && <p role="status" className="iv-web-roll-note">{feedback}</p>}
    {!saved && <p role="alert">Feedback or history could not be saved. Changes apply for this view only.</p>}
    <details className="iv-web-roll-history"><summary><VerseIcon name="history" size={17}/> Recent website activity</summary><div className="iv-web-roll-history-grid">{history(preferences.recent, 'Recent website suggestions')}{history(preferences.launched, 'Recent website launches')}</div><p className="iv-web-roll-note">Shared with the directory and Universal Bored Button. Launches are clicks, not verified visits. These are the latest five website entries from each shared 50-entry history.</p></details>
  </section>;
}
