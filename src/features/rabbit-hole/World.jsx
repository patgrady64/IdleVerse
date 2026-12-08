import { useState } from 'react';
import WorldPage from '../../layouts/WorldPage.jsx';
import VerseIcon from '../../components/VerseIcon.jsx';
import WebsiteDirectory from './WebsiteDirectory.jsx';
import WebsiteRoulette from './WebsiteRoulette.jsx';
import WebsiteCollections from './WebsiteCollections.jsx';
import '../../styles/website-directory.css';
import '../../styles/website-roulette.css';
import '../../styles/website-collections.css';

const activities = ['Internet oddities', 'Website collections'];

export default function World(props) {
  const [view, setView] = useState('directory');
  return <WorldPage {...props} activities={activities} number={1}>
    <div className="iv-rabbit-views" role="group" aria-label="Rabbit Hole tools">
      <button type="button" aria-pressed={view === 'directory'} onClick={() => setView('directory')}><VerseIcon name="grid" size={19}/> Browse directory</button>
      <button type="button" aria-pressed={view === 'roulette'} onClick={() => setView('roulette')}><VerseIcon name="shuffle" size={19}/> Website roulette</button>
      <button type="button" aria-pressed={view === 'favorites'} onClick={() => setView('favorites')}><VerseIcon name="star" size={19}/> Website favorites</button>
      <button type="button" aria-pressed={view === 'collections'} onClick={() => setView('collections')}><VerseIcon name="folder" size={19}/> Collections</button>
    </div>
    {view === 'roulette' ? <WebsiteRoulette /> : view === 'collections' ? <WebsiteCollections /> : <WebsiteDirectory key={view} favoritesOnly={view === 'favorites'} onBrowse={() => setView('directory')} />}
  </WorldPage>;
}
