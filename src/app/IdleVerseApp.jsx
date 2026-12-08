import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getRouteForLocation, getRouteHref } from './routeNavigation.js';
import { getLazyWorld } from './lazyWorlds.js';
import VersePageSuspense from '../components/VersePageSuspense.jsx';
import RecoveryPage from '../layouts/RecoveryPage.jsx';
import VerseErrorBoundary from '../components/VerseErrorBoundary.jsx';
import VerseIcon from '../components/VerseIcon.jsx';
import VerseLogo from '../components/VerseLogo.jsx';
import CosmicAtmosphere from '../components/CosmicAtmosphere.jsx';
import VerseButton from '../components/VerseButton.jsx';
import VerseWorldCard from '../components/VerseWorldCard.jsx';
import VerseQuickAccess from '../components/VerseQuickAccess.jsx';
import VerseDiscoveries from '../components/VerseDiscoveries.jsx';
import VerseContinue from '../components/VerseContinue.jsx';
import VerseDashboardSettings from '../components/VerseDashboardSettings.jsx';
import VerseActivityStatistics from '../components/VerseActivityStatistics.jsx';
import useActivityStatistics from '../hooks/useActivityStatistics.js';
import VerseDashboardTools from '../components/VerseDashboardTools.jsx';
import useDashboardPreferences from '../hooks/useDashboardPreferences.js';
import useActivitySessions from '../hooks/useActivitySessions.js';
import useWorldActivity from '../hooks/useWorldActivity.js';
import VerseDialog from '../components/VerseDialog.jsx';
import VerseTooltip from '../components/VerseTooltip.jsx';
import VerseToast from '../components/VerseToast.jsx';
import VerseInfoPanel from '../components/VerseInfoPanel.jsx';
import VerseSettings from '../components/VerseSettings.jsx';
import VerseAccount from '../components/VerseAccount.jsx';
import useIdleVerseAccount from '../hooks/useIdleVerseAccount.js';
import useCloudSync from '../hooks/useCloudSync.js';
import { readFirebaseConfig } from '../services/cloud/publicConfig.js';
import { accountStorageId } from '../services/storage/accountScope.js';
import { StorageScope, getAccountScope, createPendingScope } from '../services/storage/StorageScope.jsx';
import VerseSupportLink from '../components/VerseSupportLink.jsx';
import VerseDataManagement from '../components/VerseDataManagement.jsx';
import VerseActivityTrial from '../components/VerseActivityTrial.jsx';
import VerseSearch from '../components/VerseSearch.jsx';
import useVerseTheme from '../hooks/useVerseTheme.js';
import VerseSectionHeading from '../components/VerseSectionHeading.jsx';
import useCosmicMotion from '../hooks/useCosmicMotion.js';
import useStoredPreference from '../hooks/useStoredPreference.js';
import { SIDEBAR_STORAGE_KEY } from '../services/storage/preferences.js';
import { categories, worlds } from '../data/worlds.js';
import '../styles/tokens.css';
import '../styles/idleverse.css';
import '../styles/components.css';
import '../styles/motion.css';
import '../styles/overlays.css';
import '../styles/themes.css';
import '../styles/pages.css';
import '../styles/search.css';
import '../styles/recovery.css';
import '../styles/loading.css';
import '../styles/dashboard.css';
import '../styles/sessions.css';
import '../styles/dashboard-layout.css';
import '../styles/statistics.css';
import '../styles/data-management.css';
import '../styles/activity-trial.css';
import '../styles/support.css';
import '../styles/account.css';

export default function IdleVerseApp(props = {}) {
  const auth = useIdleVerseAccount();
  const [accountOpen, setAccountOpen] = useState(false);
  const [pendingScope] = useState(createPendingScope);
  const accountId = auth.account ? accountStorageId(readFirebaseConfig().projectId, auth.account.uid) : null;
  const initializing = auth.status === 'loading';
  const identity = initializing ? 'pending' : accountId === null ? 'guest' : `account:${accountId}`;
  // Remount every data-bearing hook and activity on an identity transition.
  // The account dialog stays open, but its previous identity's form state does not.
  return <StorageScope.Provider key={identity} value={initializing ? pendingScope : getAccountScope(accountId)}>
    <IdleVerseShell {...props} auth={auth} accountOpen={accountOpen} setAccountOpen={setAccountOpen}/>
  </StorageScope.Provider>;
}

function IdleVerseShell({ embedded = false, basePath = '/', auth, accountOpen, setAccountOpen }) {
  const titleId = useId();
  const navId = useId();
  const [category, setCategory] = useState('All worlds');
  const [menuOpen, setMenuOpen] = useState(false);
  const { value: sidebarCollapsed, update: setSidebarCollapsed } = useStoredPreference(SIDEBAR_STORAGE_KEY);
  const rootRef = useRef(null);
  const [localDialog, setDialog] = useState(null);
  const dialog = accountOpen ? 'account' : localDialog;
  const [notification, setNotification] = useState(null);
  const [motionEnabled, setMotionEnabled] = useCosmicMotion();
  const [theme, setTheme] = useVerseTheme();
  const Root = embedded ? 'section' : 'main';
  const visible = worlds.filter(world => category === 'All worlds' || world.category === category);

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const route = getRouteForLocation(pathname, basePath);
  const isOverview = route?.kind === 'overview';
  const sync = useCloudSync(auth.account, isOverview, accountOpen);
  const activity = useWorldActivity(route?.kind === 'world' ? route.id : null);
  const activitySessions = useActivitySessions();
  const tracker = useActivityStatistics(dialog !== 'data' && route?.kind === 'world' ? route.id : null);
  const dashboard = useDashboardPreferences();
  const LazyWorld = route?.kind === 'world' ? getLazyWorld(route.id) : null;
  const overviewHref = getRouteHref('overview', basePath);
  const previousPath = useRef(pathname);
  const pageRef = useRef(null);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    pageRef.current?.querySelector('[data-iv-page-heading]')?.focus();
  }, [pathname]);

  useEffect(() => {
    function handleShortcut(event) {
      if (event.defaultPrevented || event.repeat || event.altKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (embedded && !rootRef.current?.contains(document.activeElement)) return;
      if (dialog && dialog !== 'search') return;
      event.preventDefault();
      setDialog(value => value === 'search' ? null : 'search');
    }
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, [dialog, embedded]);

  function openSearchResult(id) {
    setDialog(null);
    if (id === 'overview') setCategory('All worlds');
    closeMenu();
    navigate(getRouteHref(id, basePath));
  }

  function closeMenu() { setMenuOpen(false); }

  function surprise() {
    const world = visible[Math.floor(Math.random() * visible.length)];
    if (world) navigate(getRouteHref(world.id, basePath));
    closeMenu();
  }

  function home() {
    setCategory('All worlds');
    closeMenu();
    if (!isOverview) navigate(overviewHref);
  }

  function resetView() {
    home();
    setDialog(null);
    setNotification({ title: 'View reset', description: 'All worlds are visible again. Your motion preference is unchanged.' });
  }

  return (
    <Root ref={rootRef} className="iv-root" data-iv-theme={theme} data-iv-motion={motionEnabled ? 'on' : 'off'} aria-labelledby={titleId}>
      <div className={`iv-shell${sidebarCollapsed ? ' iv-shell-collapsed' : ''}`}>
        <aside className={`iv-sidebar${menuOpen ? ' iv-sidebar-open' : ''}`}>
          <div className="iv-brand"><VerseLogo /><div className="iv-brand-copy"><h1 id={titleId}>Idle<span>Verse</span></h1><p>THE UNIVERSE IS YOURS</p></div></div>
          <button type="button" className="iv-menu-toggle" onClick={() => setMenuOpen(value => !value)} aria-expanded={menuOpen} aria-controls={navId} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}><VerseIcon name={menuOpen ? 'close' : 'menu'} /></button>
          <button type="button" className="iv-collapse-toggle" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!sidebarCollapsed} aria-controls={navId} onClick={() => setSidebarCollapsed(value => !value)}><VerseIcon name="chevron" size={16} /><span>{sidebarCollapsed ? 'Expand' : 'Collapse'}</span></button>
          <nav id={navId} className="iv-navigation" aria-label="IdleVerse worlds">
            <p className="iv-nav-label">DISCOVER</p>
            <Link to={overviewHref} className="iv-nav-item" aria-current={isOverview ? 'page' : undefined} title="Overview" onClick={() => { setCategory('All worlds'); closeMenu(); }}><VerseIcon name="home" size={19} /><span className="iv-nav-copy">Overview</span></Link>
            <p className="iv-nav-label">YOUR WORLDS</p>
            {worlds.map(world => <Link to={getRouteHref(world.id, basePath)} key={world.id} className="iv-nav-item" aria-current={route?.id === world.id ? 'page' : undefined} title={world.name} onClick={closeMenu}><span className={`iv-world-color iv-${world.color}`}><VerseIcon name={world.icon} size={19} /></span><span className="iv-nav-copy">{world.name}</span></Link>)}
          </nav>
          <div className="iv-sidebar-footer"><div className="iv-footer-mark"><VerseIcon name="spark" size={17} /></div><div><strong>PGDevHouse</strong><p>Dashboard preview · Phase 06B</p></div></div>
        </aside>
        <div className="iv-main">
          <header className="iv-topbar"><span className="iv-breadcrumb">Universe <VerseIcon name="chevron" size={14} /> {route?.name ?? 'Lost in space'}</span><div className="iv-topbar-actions"><VerseButton className="iv-search-trigger" aria-label="Search IdleVerse" aria-keyshortcuts="Meta+K Control+K" onClick={() => setDialog('search')}><VerseIcon name="search" size={16} /><span>Search</span><kbd>⌘ K</kbd></VerseButton><VerseButton className="iv-motion-toggle" aria-label="Motion: cosmic animations" title="Allow animations (system reduced motion takes precedence)" aria-pressed={motionEnabled} onClick={() => setMotionEnabled(value => !value)}><VerseIcon name="spark" size={15} /><span>Motion: {motionEnabled ? 'On' : 'Off'}</span></VerseButton><VerseTooltip text="Learn how IdleVerse works and reset the current view."><VerseButton className="iv-help-button" onClick={() => setDialog('help')}><span aria-hidden="true">?</span> Help</VerseButton></VerseTooltip><VerseButton className="iv-settings-button" onClick={() => setDialog('settings')}><span aria-hidden="true">⚙</span> Settings</VerseButton><VerseButton className="iv-account-trigger" aria-label={auth.account ? 'Your account' : 'Sign in or create account'} onClick={() => { setDialog(null); setAccountOpen(true); }}><VerseIcon name="user" size={17}/><span>{auth.account ? 'Account' : 'Sign in'}</span></VerseButton><span className="iv-live"><span /> Dashboard preview · 07.04</span></div></header>
          {auth.status === 'loading' && <p className="iv-account-note">Restoring account session. Changes made before the account is ready are temporary.</p>}
          <div ref={pageRef}>
          <VerseErrorBoundary key={pathname} onRecovered={() => pageRef.current?.querySelector('[data-iv-page-heading]')?.focus()} renderFallback={retry => <RecoveryPage pathname={pathname} basePath={basePath} overviewHref={overviewHref} onSearch={() => setDialog('search')} onRetry={retry} />}>
          {isOverview ? <>
          <section className="iv-hero" aria-label="Welcome">
            <div className="iv-hero-art" aria-hidden="true" />
            <CosmicAtmosphere />
            <div className="iv-hero-content"><p className="iv-kicker"><VerseIcon name="spark" size={16} /> YOUR SPACE. YOUR PACE.</p><h2 tabIndex={-1} data-iv-page-heading>Free time.<br />Infinite <span>possibilities.</span></h2><p className="iv-tagline">A universe of possibilities.</p><p className="iv-intro">Explore. Play. Learn. Create. Relax.<br />Whatever your mood, there is a world waiting for you.</p><VerseButton className="iv-primary" onClick={surprise}><VerseIcon name="shuffle" size={20} /> I’m bored <VerseIcon name="arrow" size={18} /></VerseButton><span className="iv-hero-note">Visit a random world</span><VerseButton className="iv-activity-trial" onClick={() => setDialog('activity-trial')}><VerseIcon name="spark" size={17} /> Try an activity</VerseButton></div>
            <div className="iv-coordinate" aria-hidden="true">IV / 001 <span>•</span> EXPLORE THE UNKNOWN</div>
          </section>
          <VerseDashboardTools pins={dashboard.preferences.pins} basePath={basePath} onCustomize={() => setDialog('dashboard')} />
          <div className="iv-dashboard-sections" data-iv-density={dashboard.preferences.density}>
            {dashboard.preferences.order.filter(id => !dashboard.preferences.hidden.includes(id)).map(id => <Fragment key={id}>{({
              quick: () => <VerseQuickAccess favorites={activity.favorites} recent={activity.recent} basePath={basePath} onClearRecent={activity.clearRecent} />,
              continue: () => <VerseContinue sessions={activitySessions.sessions} durable={activitySessions.durable} basePath={basePath} />,
              worlds: () => <section className="iv-worlds" aria-label="Explore the worlds">
            <VerseSectionHeading eyebrow="FIND YOUR NEXT ADVENTURE" title="Explore your worlds" aside={`${visible.length} worlds`} />
            <div className="iv-filters" role="group" aria-label="Filter worlds">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
            <div className="iv-grid">{visible.map((world, index) => <div className="iv-world-card-wrap" key={world.id}><VerseWorldCard world={world} number={worlds.indexOf(world) + 1} orbitAngle={index * 13} to={getRouteHref(world.id, basePath)} onSelect={closeMenu} /><button type="button" className="iv-world-favorite" aria-label={`Favorite ${world.name}`} aria-pressed={activity.favorites.includes(world.id)} title={activity.favorites.includes(world.id) ? 'Remove from favorites' : 'Add to favorites'} onClick={() => activity.toggleFavorite(world.id)}><VerseIcon name="star" size={18} /></button></div>)}</div>
          </section>,
              discoveries: () => <VerseDiscoveries favorites={activity.favorites} recent={activity.recent} basePath={basePath} />,
              statistics: () => <VerseActivityStatistics tracker={tracker} onClear={() => setDialog('clear-statistics')} />,
            })[id]()}</Fragment>)}
          </div>
          </> : LazyWorld ? <VersePageSuspense worldName={route.name}><LazyWorld key={route.id} world={route} overviewHref={overviewHref} activitySessions={activitySessions} /></VersePageSuspense> : <RecoveryPage pathname={pathname} basePath={basePath} overviewHref={overviewHref} onSearch={() => setDialog('search')} />}
          </VerseErrorBoundary>
          </div>
          <footer className="iv-footer"><span>A PGDevHouse creation · IdleVerse</span><VerseSupportLink /><span>Phase 06B · Explorer profiles</span></footer>
        </div>
      </div>
      {dialog === 'account' && <VerseAccount auth={auth} sync={sync} onManageData={() => { setAccountOpen(false); home(); setDialog('data'); }} onClose={() => { setAccountOpen(false); rootRef.current?.querySelector('.iv-account-trigger')?.focus(); }} />}
      {dialog === 'activity-trial' && <VerseActivityTrial favoriteWorlds={activity.favorites} basePath={basePath} onClose={() => setDialog(null)} />}
      {dialog === 'dashboard' && <VerseDashboardSettings preferences={dashboard.preferences} durable={dashboard.durable} onChange={dashboard.update} onClose={() => setDialog(null)} />}
      {dialog === 'search' && <VerseSearch onClose={() => setDialog(null)} onSelect={openSearchResult} />}
      {dialog === 'settings' && <VerseSettings theme={theme} onThemeChange={setTheme} motionEnabled={motionEnabled} onMotionChange={setMotionEnabled} tracker={tracker} onClearStatistics={() => setDialog('clear-statistics')} onDataManagement={() => { home(); setDialog('data'); }} onClose={() => setDialog(null)} />}
      {dialog === 'data' && <VerseDataManagement beforeReplace={() => sync.pause({ forget: true })} onClose={() => setDialog('settings')} />}
      {dialog === 'help' && <VerseDialog key="help" title="Welcome to IdleVerse" description="A universe of activities, at your own pace." onClose={() => setDialog(null)} actions={<><VerseButton variant="secondary" onClick={() => setDialog('reset')}>Reset view…</VerseButton><VerseButton variant="primary" data-iv-initial-focus onClick={() => setDialog(null)}>Got it</VerseButton></>}>
        <VerseInfoPanel title="Explore your worlds">Choose an activity card or use a category filter to find a world that interests you.</VerseInfoPanel>
        <VerseInfoPanel title="Search anywhere">Press Command + K (Mac) or Control + K (Windows/Linux) to find a world by name or interest.</VerseInfoPanel>
        <VerseInfoPanel title="Try the Bored Button">Visit a random world from the current category, or choose All worlds for the full selection.</VerseInfoPanel>
        <VerseInfoPanel title="Your space, your pace">Use the Motion control to enable or disable decorative animations. The creative scratchpad and starter external activities are available now. Other native activity engines are still in development.</VerseInfoPanel>
      </VerseDialog>}
      {dialog === 'clear-statistics' && <VerseDialog key="clear-statistics" title="Clear activity statistics?" description="This removes recorded visit counts and visible time. Favorites, recent history, drafts and settings are unchanged." onClose={() => setDialog(null)} actions={<><VerseButton variant="secondary" data-iv-initial-focus onClick={() => setDialog(null)}>Cancel</VerseButton><VerseButton variant="primary" onClick={() => { tracker.clear(); setDialog(null); }}>Clear statistics</VerseButton></>} />}
      {dialog === 'reset' && <VerseDialog key="reset" title="Reset your current view?" description="This returns to the overview and restores the All worlds filter. Your motion preference and other saved settings are not changed." onClose={() => setDialog(null)} actions={<><VerseButton variant="secondary" data-iv-initial-focus onClick={() => setDialog(null)}>Cancel</VerseButton><VerseButton variant="primary" onClick={resetView}>Reset view</VerseButton></>} />}
      <VerseToast message={notification} onDismiss={() => setNotification(null)} />
    </Root>
  );
}
