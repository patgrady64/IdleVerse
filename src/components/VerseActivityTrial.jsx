import { useState } from 'react';
import { Link } from 'react-router-dom';
import VerseDialog from './VerseDialog.jsx';
import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';
import { activityCatalog } from '../data/activityCatalog.js';
import { chooseActivity } from '../engines/recommendation/chooseActivity.js';
import { getRouteHref } from '../app/routeNavigation.js';

export default function VerseActivityTrial({ basePath = '/', onClose, catalog = activityCatalog, random = Math.random }) {
  const [selected, setSelected] = useState(() => chooseActivity({ catalog, random }));
  const external = selected?.launch.kind === 'external';
  const actions = <>
    {selected && <VerseButton variant="secondary" disabled={catalog.length < 2} data-iv-initial-focus onClick={() => setSelected(previous => chooseActivity({ catalog, previousId: previous.id, random }))}><VerseIcon name="shuffle" size={17} /> Try another</VerseButton>}
    {selected && (external ? <a className="iv-button iv-button--primary iv-activity-launch" href={selected.launch.url} target="_blank" rel="noopener noreferrer">Open website <span aria-hidden="true">↗</span></a> : <Link className="iv-button iv-button--primary iv-activity-launch" to={getRouteHref(selected.launch.worldId, basePath)} onClick={onClose}>Start activity <VerseIcon name="arrow" size={17} /></Link>)}
    {!selected && <VerseButton variant="secondary" data-iv-initial-focus onClick={onClose}>Close</VerseButton>}
  </>;
  return <VerseDialog title="Try an activity" description="An early look at the Universal Bored Button. Choose something to do, not just somewhere to go." actions={actions} onClose={onClose}>
    {selected ? <div className="iv-activity-preview" aria-live="polite">
      <p className="iv-activity-kicker"><VerseIcon name={external ? 'orbit' : 'pen'} size={18} /> {external ? 'External destination' : 'Inside IdleVerse'}</p>
      <h3>{selected.title}</h3>
      <p>{selected.description}</p>
      <div className="iv-activity-tags"><span>{selected.category}</span><span>Try for {selected.minMinutes}+ min</span><span>{selected.energy} energy</span></div>
      {external && <p className="iv-activity-external">Opens {new URL(selected.launch.url).hostname} in a new tab. External sites have their own content, privacy practices and availability.</p>}
    </div> : <p role="status">No activities are available yet. Return to your worlds to explore.</p>}
    <p className="iv-activity-external">{catalog.length} starter activities · Time and energy filters are coming next.</p>
  </VerseDialog>;
}
