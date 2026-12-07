import { useId, useState } from 'react';
import VerseIcon from '../components/VerseIcon.jsx';
import VerseLogo from '../components/VerseLogo.jsx';
import CosmicAtmosphere from '../components/CosmicAtmosphere.jsx';
import VerseButton from '../components/VerseButton.jsx';
import VerseWorldCard from '../components/VerseWorldCard.jsx';
import VerseDialog from '../components/VerseDialog.jsx';
import VerseTooltip from '../components/VerseTooltip.jsx';
import VerseToast from '../components/VerseToast.jsx';
import VerseInfoPanel from '../components/VerseInfoPanel.jsx';
import VerseSettings from '../components/VerseSettings.jsx';
import useVerseTheme from '../hooks/useVerseTheme.js';
import VerseSectionHeading from '../components/VerseSectionHeading.jsx';
import useCosmicMotion from '../hooks/useCosmicMotion.js';
import { categories, worlds } from '../data/worlds.js';
import '../styles/tokens.css';
import '../styles/idleverse.css';
import '../styles/components.css';
import '../styles/motion.css';
import '../styles/overlays.css';
import '../styles/themes.css';

export default function IdleVerseApp({ embedded = false } = {}) {
  const titleId = useId();
  const navId = useId();
  const detailId = useId();
  const [category, setCategory] = useState('All worlds');
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [notification, setNotification] = useState(null);
  const [motionEnabled, setMotionEnabled] = useCosmicMotion();
  const [theme, setTheme] = useVerseTheme();
  const Root = embedded ? 'section' : 'main';
  const visible = worlds.filter(world => category === 'All worlds' || world.category === category);

  function chooseWorld(world, resetFilter = false) {
    setSelected(world);
    if (resetFilter) setCategory('All worlds');
    setMenuOpen(false);
  }

  function surprise() {
    const candidates = visible.filter(world => world.id !== selected?.id);
    const pool = candidates.length ? candidates : visible;
    chooseWorld(pool[Math.floor(Math.random() * pool.length)]);
  }

  function home() {
    setSelected(null);
    setCategory('All worlds');
    setMenuOpen(false);
  }

  function resetView() {
    home();
    setDialog(null);
    setNotification({ title: 'View reset', description: 'All worlds are visible again. Your motion preference is unchanged.' });
  }

  return (
    <Root className="iv-root" data-iv-theme={theme} data-iv-motion={motionEnabled ? 'on' : 'off'} aria-labelledby={titleId}>
      <div className="iv-shell">
        <aside className={`iv-sidebar${menuOpen ? ' iv-sidebar-open' : ''}`}>
          <div className="iv-brand"><VerseLogo /><div><h1 id={titleId}>Idle<span>Verse</span></h1><p>THE UNIVERSE IS YOURS</p></div></div>
          <button type="button" className="iv-menu-toggle" onClick={() => setMenuOpen(value => !value)} aria-expanded={menuOpen} aria-controls={navId} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}><VerseIcon name={menuOpen ? 'close' : 'menu'} /></button>
          <nav id={navId} className="iv-navigation" aria-label="IdleVerse worlds">
            <p className="iv-nav-label">DISCOVER</p>
            <button type="button" className="iv-nav-item" aria-current={!selected ? 'page' : undefined} onClick={home}><VerseIcon name="home" size={19} /> Overview</button>
            <p className="iv-nav-label">YOUR WORLDS</p>
            {worlds.map(world => <button type="button" key={world.id} className="iv-nav-item" aria-current={selected?.id === world.id ? 'page' : undefined} onClick={() => chooseWorld(world, true)}><span className={`iv-world-color iv-${world.color}`}><VerseIcon name={world.icon} size={19} /></span>{world.name}</button>)}
          </nav>
          <div className="iv-sidebar-footer"><div className="iv-footer-mark"><VerseIcon name="spark" size={17} /></div><div><strong>PGDevHouse</strong><p>Design preview · Phase 01</p></div></div>
        </aside>
        <div className="iv-main">
          <header className="iv-topbar"><span className="iv-breadcrumb">Universe <VerseIcon name="chevron" size={14} /> Overview</span><div className="iv-topbar-actions"><VerseButton className="iv-motion-toggle" aria-label="Motion: cosmic animations" title="Allow animations (system reduced motion takes precedence)" aria-pressed={motionEnabled} onClick={() => setMotionEnabled(value => !value)}><VerseIcon name="spark" size={15} /><span>Motion: {motionEnabled ? 'On' : 'Off'}</span></VerseButton><VerseTooltip text="Learn how IdleVerse works and reset the current view."><VerseButton className="iv-help-button" onClick={() => setDialog('help')}><span aria-hidden="true">?</span> Help</VerseButton></VerseTooltip><VerseButton className="iv-settings-button" onClick={() => setDialog('settings')}><span aria-hidden="true">⚙</span> Settings</VerseButton><span className="iv-live"><span /> Design preview · 01.05</span></div></header>
          <section className="iv-hero" aria-label="Welcome">
            <div className="iv-hero-art" aria-hidden="true" />
            <CosmicAtmosphere />
            <div className="iv-hero-content"><p className="iv-kicker"><VerseIcon name="spark" size={16} /> YOUR SPACE. YOUR PACE.</p><h2>Free time.<br />Infinite <span>possibilities.</span></h2><p className="iv-tagline">A universe of possibilities.</p><p className="iv-intro">Explore. Play. Learn. Create. Relax.<br />Whatever your mood, there is a world waiting for you.</p><VerseButton className="iv-primary" onClick={surprise}><VerseIcon name="shuffle" size={20} /> I’m bored <VerseIcon name="arrow" size={18} /></VerseButton><span className="iv-hero-note">Preview a random world</span></div>
            <div className="iv-coordinate" aria-hidden="true">IV / 001 <span>•</span> EXPLORE THE UNKNOWN</div>
          </section>
          {selected && <section key={selected.id} className={`iv-detail iv-${selected.color}`} aria-labelledby={detailId} aria-live="polite"><div className="iv-detail-icon"><VerseIcon name={selected.icon} size={30} /></div><div className="iv-detail-copy"><p className="iv-kicker">WORLD PREVIEW · IN DEVELOPMENT</p><h2 id={detailId}>{selected.name}</h2><p>{selected.detail}</p><p className="iv-detail-note">This activity area is planned, but its games and tools are not available yet.</p></div><VerseButton className="iv-icon-button" aria-label="Close world preview" onClick={() => setSelected(null)}><VerseIcon name="close" size={20} /></VerseButton></section>}
          <section className="iv-worlds" aria-label="Explore the worlds">
            <VerseSectionHeading eyebrow="FIND YOUR NEXT ADVENTURE" title="Explore your worlds" aside={`${visible.length} worlds`} />
            <div className="iv-filters" role="group" aria-label="Filter worlds">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => { setCategory(item); setSelected(null); }}>{item}</button>)}</div>
            <div className="iv-grid">{visible.map((world, index) => <VerseWorldCard key={world.id} world={world} number={worlds.indexOf(world) + 1} orbitAngle={index * 13} onSelect={chooseWorld} />)}</div>
          </section>
          <footer className="iv-footer"><span>A PGDevHouse creation · IdleVerse</span><span>Phase 01 · Project foundation ready</span></footer>
        </div>
      </div>
      {dialog === 'settings' && <VerseSettings theme={theme} onThemeChange={setTheme} motionEnabled={motionEnabled} onMotionChange={setMotionEnabled} onClose={() => setDialog(null)} />}
      {dialog === 'help' && <VerseDialog key="help" title="Welcome to IdleVerse" description="A universe of activities, at your own pace." onClose={() => setDialog(null)} actions={<><VerseButton variant="secondary" onClick={() => setDialog('reset')}>Reset view…</VerseButton><VerseButton variant="primary" data-iv-initial-focus onClick={() => setDialog(null)}>Got it</VerseButton></>}>
        <VerseInfoPanel title="Explore your worlds">Choose an activity card or use a category filter to find a world that interests you.</VerseInfoPanel>
        <VerseInfoPanel title="Try the Bored Button">Preview a random world from the current category, or choose All worlds for the full selection.</VerseInfoPanel>
        <VerseInfoPanel title="Your space, your pace">Use the Motion control to enable or disable decorative animations. The actual games and activities are still in development.</VerseInfoPanel>
      </VerseDialog>}
      {dialog === 'reset' && <VerseDialog key="reset" title="Reset your current view?" description="This closes the current world preview and restores the All worlds filter. Your motion preference and other saved settings are not changed." onClose={() => setDialog(null)} actions={<><VerseButton variant="secondary" data-iv-initial-focus onClick={() => setDialog(null)}>Cancel</VerseButton><VerseButton variant="primary" onClick={resetView}>Reset view</VerseButton></>} />}
      <VerseToast message={notification} onDismiss={() => setNotification(null)} />
    </Root>
  );
}
