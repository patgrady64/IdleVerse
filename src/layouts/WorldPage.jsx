import { useId } from 'react';
import { Link } from 'react-router-dom';
import VerseIcon from '../components/VerseIcon.jsx';

const activities = {
  'rabbit-hole': ['Website roulette', 'Internet oddities', 'Favorites & discovery history'],
  arcade: ['Classic arcade games', 'Browser game directory', 'High scores'],
  puzzles: ['Jigsaw puzzles', 'Sudoku', 'Logic & word puzzles'],
  coloring: ['Coloring pages', 'Mandala generator', 'Pixel art & drawing'],
  quests: ['Personalized quests', 'Campaigns', 'Character progression'],
  observatory: ['Fascinating topics', 'Science simulations', 'Knowledge challenges'],
  laboratory: ['Programming puzzles', 'Cryptography', 'Digital forensics'],
  mysteries: ['Fictional investigations', 'Riddles', 'Escape rooms'],
  workshop: ['Creative writing', 'Story generators', 'Worldbuilding'],
  sanctuary: ['Ambient sounds', 'Virtual scenery', 'Relaxing experiences'],
};

export default function WorldPage({ world, overviewHref }) {
  const headingId = useId();
  return <section className={`iv-world-page iv-${world.color}`} aria-labelledby={headingId}>
    <Link className="iv-world-back" to={overviewHref}><VerseIcon name="arrow" size={17} /> Back to overview</Link>
    <div className="iv-world-banner">
      <div className="iv-world-banner-art" aria-hidden="true"><div className="iv-world-orbit" /><VerseIcon name={world.icon} size={112} /></div>
      <div className="iv-world-banner-copy">
        <p className="iv-kicker"><VerseIcon name={world.icon} size={18} /> {world.category.toUpperCase()} · WORLD {String(Object.keys(activities).indexOf(world.id) + 1).padStart(2, '0')}</p>
        <h2 id={headingId} tabIndex={-1} data-iv-page-heading>{world.name}</h2>
        <p>{world.description}</p>
        <span className="iv-world-status"><span /> In development</span>
      </div>
    </div>
    <div className="iv-world-roadmap">
      <p className="iv-kicker">THE NEXT FRONTIER</p>
      <h3>What awaits you</h3>
      <p>{world.detail}</p>
      <div className="iv-world-activity-grid">
        {activities[world.id].map((name, index) => <article className="iv-world-activity" key={name}>
          <div className="iv-world-activity-index"><VerseIcon name={world.icon} size={24} /><span>{String(index + 1).padStart(2, '0')}</span></div>
          <h4>{name}</h4><p>Coming in a future update</p>
        </article>)}
      </div>
      <p className="iv-world-disclaimer">This world has its own page now, but its games and tools are not available yet.</p>
    </div>
  </section>;
}
