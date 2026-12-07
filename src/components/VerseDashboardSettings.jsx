import VerseButton from './VerseButton.jsx';
import VerseDialog from './VerseDialog.jsx';
import { dashboardSections, moveDashboardSection, normalizeDashboard, PIN_LIMIT, toggleDashboardPin, toggleDashboardSection } from '../data/dashboardPreferences.js';
import { worlds } from '../data/worlds.js';

export default function VerseDashboardSettings({ preferences, durable, onChange, onClose }) {
  return <VerseDialog title="Customize your dashboard" description="Make the overview your own. Changes apply immediately and are saved in this browser." onClose={onClose}
    actions={<><VerseButton variant="secondary" onClick={() => onChange(normalizeDashboard(null))}>Restore default layout</VerseButton><VerseButton variant="primary" data-iv-initial-focus onClick={onClose}>Done</VerseButton></>}>
    {!durable && <p role="status" className="iv-save-warning">Layout changes are available for this session only. Browser storage is unavailable.</p>}
    <fieldset className="iv-layout-fieldset"><legend>Card density</legend>
      <div className="iv-layout-density-options">{['comfortable', 'compact'].map(density => <VerseButton key={density} variant="secondary" aria-pressed={preferences.density === density} onClick={() => onChange({ ...preferences, density })}>{density === 'comfortable' ? 'Comfortable' : 'Compact'}</VerseButton>)}</div>
    </fieldset>
    <fieldset className="iv-layout-fieldset"><legend>Homepage sections</legend>
      <p>Move sections up or down, or hide the ones you don't need. The world grid always stays available.</p>
      <ol className="iv-layout-order">{preferences.order.map((id, index) => {
        const section = dashboardSections.find(item => item.id === id);
        return <li key={id}>
          <label className="iv-layout-section-label"><input type="checkbox" checked={!preferences.hidden.includes(id)} disabled={section.required} onChange={() => onChange(toggleDashboardSection(preferences, id))} /><span>{section.label}{section.required && <small>Always available</small>}</span></label>
          <div className="iv-layout-move"><VerseButton variant="secondary" aria-label={`Move ${section.label} up`} disabled={index === 0} onClick={() => onChange(moveDashboardSection(preferences, id, -1))}>↑</VerseButton><VerseButton variant="secondary" aria-label={`Move ${section.label} down`} disabled={index === preferences.order.length - 1} onClick={() => onChange(moveDashboardSection(preferences, id, 1))}>↓</VerseButton></div>
        </li>;
      })}</ol>
    </fieldset>
    <fieldset className="iv-layout-fieldset"><legend>Pinned shortcuts ({preferences.pins.length}/{PIN_LIMIT})</legend>
      <p>Pin up to four worlds just below the welcome banner. Pins are separate from your favorites.</p>
      <div className="iv-layout-pin-options">{worlds.map(world => <label key={world.id}><input type="checkbox" checked={preferences.pins.includes(world.id)} disabled={!preferences.pins.includes(world.id) && preferences.pins.length >= PIN_LIMIT} onChange={() => onChange(toggleDashboardPin(preferences, world.id))} />{world.name}</label>)}</div>
    </fieldset>
  </VerseDialog>;
}
