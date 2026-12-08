import { useState } from 'react';
import VerseButton from '../../components/VerseButton.jsx';
import VerseIcon from '../../components/VerseIcon.jsx';
import { useStorageScope } from '../../services/storage/StorageScope.jsx';
import { loadActivityRecommendation, saveActivityRecommendation, rememberActivityLaunch } from '../../data/activityRecommendation.js';
import { websiteCatalog } from '../../data/websites/websiteCatalog.js';
import { COLLECTION_LIMIT, COLLECTION_SITE_LIMIT, COLLECTION_NAME_LIMIT, createWebsiteCollection, renameWebsiteCollection, deleteWebsiteCollection, addWebsiteToCollection, removeWebsiteFromCollection } from '../../data/websiteCollections.js';

export default function WebsiteCollections({ catalog = websiteCatalog }) {
  const { storage } = useStorageScope();
  const [preferences, setPreferences] = useState(() => loadActivityRecommendation(storage));
  const [selected, setSelected] = useState('');
  const [editor, setEditor] = useState(null);
  const [name, setName] = useState('');
  const [siteId, setSiteId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const collections = preferences.websiteCollections ?? [];
  const active = collections.find(item => item.id === selected) ?? collections[0];
  const candidates = active ? catalog.filter(site => !active.siteIds.includes(site.id)).sort((a,b) => a.title.localeCompare(b.title)) : [];
  const siteById = new Map(catalog.map(site => [site.id, site]));
  function commit(next, success) {
    if (next === preferences) { setError('Change not saved. Check the name, duplicate entries or collection limits.'); return false; }
    if (!saveActivityRecommendation(next, storage)) { setError('Could not save changes. Your previous collection is unchanged.'); return false; }
    setPreferences(next); setMessage(success); setError(''); return true;
  }
  function select(id) { setSelected(id); setEditor(null); setSiteId(''); setConfirmDelete(false); setError(''); setMessage(''); }
  function submitName(event) {
    event.preventDefault();
    const id = editor === 'create' ? globalThis.crypto.randomUUID() : active.id;
    const next = editor === 'create' ? createWebsiteCollection(preferences, id, name) : renameWebsiteCollection(preferences, id, name);
    if (commit(next, editor === 'create' ? 'Collection created.' : 'Collection renamed.')) { setSelected(id); setEditor(null); setSiteId(''); }
  }
  return <section className="iv-website-collections" aria-label="Website collections">
    <header className="iv-web-roll-heading"><div><p className="iv-kicker"><VerseIcon name="folder" size={18}/> YOUR PERSONAL LIBRARY</p><h3>Website collections</h3><p>Group interesting websites however you like. Collections are private and do not affect roulette.</p></div><span className="iv-web-roll-count">{collections.length} / {COLLECTION_LIMIT} collections</span></header>
    <div className="iv-collections-layout">
      <aside className="iv-collections-sidebar" aria-label="Your collections"><h4>Your collections</h4>
        {collections.map(item => <button key={item.id} type="button" className="iv-collection-choice" aria-pressed={active?.id === item.id} onClick={() => select(item.id)}><VerseIcon name="folder" size={20}/><span>{item.name}<small>{item.siteIds.length} websites</small></span></button>)}
        <VerseButton variant="primary" disabled={collections.length >= COLLECTION_LIMIT} onClick={() => { setEditor('create'); setName(''); setConfirmDelete(false); setError(''); }}>+ New collection</VerseButton>
      </aside>
      <div className="iv-collection-content">
        {editor && <form className="iv-collection-form" onSubmit={submitName}><h4>{editor === 'create' ? 'Create collection' : 'Rename collection'}</h4><label>Collection name<input required maxLength={COLLECTION_NAME_LIMIT} value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Brain games" /></label><div className="iv-collection-actions"><VerseButton variant="primary" type="submit" disabled={!name.trim() || (editor === 'rename' && name.trim() === active?.name)}>{editor === 'create' ? 'Create' : 'Save name'}</VerseButton><VerseButton variant="secondary" onClick={() => { setEditor(null); setError(''); }}>Cancel</VerseButton></div></form>}
        {active ? <><div className="iv-collection-title"><div><p className="iv-kicker">COLLECTION</p><h4>{active.name}</h4><p>{active.siteIds.length} saved websites</p></div><div className="iv-collection-actions"><VerseButton variant="secondary" onClick={() => { setName(active.name); setEditor('rename'); setConfirmDelete(false); setError(''); }}>Rename</VerseButton><VerseButton variant="ghost" onClick={() => { setConfirmDelete(true); setEditor(null); }}>Delete collection</VerseButton></div></div>
          {confirmDelete && <div className="iv-collection-confirm"><strong>Delete {active.name}?</strong><p>Only this collection is removed. Your favorites, feedback and other collections remain intact.</p><div className="iv-collection-actions"><VerseButton variant="secondary" onClick={() => { if (commit(deleteWebsiteCollection(preferences, active.id), 'Collection deleted.')) { setSelected(''); setConfirmDelete(false); setSiteId(''); } }}>Confirm delete</VerseButton><VerseButton variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</VerseButton></div></div>}
          <form className="iv-collection-add" onSubmit={event => { event.preventDefault(); if (commit(addWebsiteToCollection(preferences, active.id, siteId, catalog), 'Website added.')) setSiteId(''); }}><label>Add a website<select value={siteId} onChange={event => setSiteId(event.target.value)} disabled={!candidates.length || active.siteIds.length >= COLLECTION_SITE_LIMIT}><option value="">Choose a catalog website</option>{candidates.map(site => <option key={site.id} value={site.id}>{site.title}{preferences.blockedIds.includes(site.id) ? ' (blocked)' : ''}</option>)}</select></label><VerseButton variant="primary" type="submit" disabled={!siteId || active.siteIds.length >= COLLECTION_SITE_LIMIT}>Add website</VerseButton></form>
          {!active.siteIds.length ? <div className="iv-collection-empty"><VerseIcon name="folder" size={36}/><h4>No websites in this collection</h4><p>Choose a catalog website above to start your collection.</p></div> : <ul className="iv-collection-sites">{active.siteIds.map(id => { const site = siteById.get(id); const blocked = preferences.blockedIds.includes(id); return <li key={id}><div><strong>{site?.title ?? `Unavailable website (${id})`}</strong><small>{blocked ? 'Blocked from roulette' : site ? `${site.category} · ${new URL(site.canonicalUrl).hostname}` : 'Not in current catalog'}</small></div><div className="iv-collection-actions">{site && !blocked && <a className="iv-button iv-button--secondary" href={site.canonicalUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${site.title}`} onClick={() => commit(rememberActivityLaunch(preferences, id), 'Launch recorded.')}>Open ↗</a>}<VerseButton variant="ghost" aria-label={`Remove ${site?.title ?? id} from collection`} onClick={() => commit(removeWebsiteFromCollection(preferences, active.id, id), 'Website removed from collection.')}>Remove</VerseButton></div></li>; })}</ul>}
        </> : !editor && <div className="iv-collection-empty"><VerseIcon name="folder" size={42}/><h4>No collections yet</h4><p>Create a collection to organize your discoveries.</p></div>}
        {error && <p role="alert" className="iv-collection-error">{error}</p>}
        {message && <p role="status" className="iv-web-roll-note">{message}</p>}
      </div>
    </div>
  </section>;
}
