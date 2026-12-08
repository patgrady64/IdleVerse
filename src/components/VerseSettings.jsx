import { useId } from 'react';
import VerseDialog from './VerseDialog.jsx';
import VerseButton from './VerseButton.jsx';
import { DEFAULT_THEME, themes } from '../data/themes.js';
import { readFirebaseConfig } from '../services/cloud/publicConfig.js';

export default function VerseSettings({ theme, onThemeChange, motionEnabled, onMotionChange, tracker, onClearStatistics, onDataManagement, onClose }) {
  const groupId = useId();
  return (
    <VerseDialog title="Personalize your universe" description="Choose an appearance that feels right. Changes are applied immediately and saved on this browser." onClose={onClose}
      actions={<><VerseButton variant="secondary" onClick={() => onThemeChange(DEFAULT_THEME)}>Restore default theme</VerseButton><VerseButton variant="primary" data-iv-initial-focus onClick={onClose}>Done</VerseButton></>}>
      <fieldset className="iv-theme-fieldset">
        <legend>Appearance</legend>
        <div className="iv-theme-grid">
          {themes.map(option => (
            <label className="iv-theme-option" key={option.id}>
              <input type="radio" name={groupId} value={option.id} checked={theme === option.id} onChange={() => onThemeChange(option.id)} aria-label={option.name} />
              <span className="iv-theme-option-body">
                <span className="iv-theme-swatches" aria-hidden="true">{option.colors.map(color => <span key={color} style={{ backgroundColor: color }} />)}</span>
                <strong>{option.name}</strong>
                <span className="iv-theme-description">{option.description}</span>
                {theme === option.id && <span className="iv-theme-active" aria-hidden="true">✓ Active</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="iv-settings-motion">
        <div><strong>Cosmic motion</strong><p>Stars, particles and transitions. Your system reduced-motion preference takes priority.</p></div>
        <VerseButton variant="secondary" aria-label="Cosmic motion in settings" aria-pressed={motionEnabled} onClick={() => onMotionChange(value => !value)}>{motionEnabled ? 'On' : 'Off'}</VerseButton>
      </div>
      {tracker && <div className="iv-settings-motion"><div><strong>Activity statistics</strong><p>Optional local tracking of world visits and visible time. Pausing keeps existing statistics.</p></div><VerseButton variant="secondary" aria-label="Activity tracking in settings" aria-pressed={tracker.statistics.enabled} onClick={() => tracker.setEnabled(!tracker.statistics.enabled)}>{tracker.statistics.enabled ? 'On' : 'Off'}</VerseButton><VerseButton variant="ghost" onClick={onClearStatistics}>Clear statistics</VerseButton></div>}
      <div className="iv-settings-motion"><div><strong>Cloud accounts</strong><p>{readFirebaseConfig() ? 'Firebase web configuration present. Authentication service ready; sign-in interface and cloud synchronization are not enabled yet.' : 'Guest mode. Cloud accounts are not configured; your progress stays on this browser.'}</p></div></div>
      {onDataManagement && <div className="iv-settings-motion"><div><strong>Data management</strong><p>Export, restore or reset locally saved IdleVerse data.</p></div><VerseButton variant="secondary" onClick={onDataManagement}>Manage data</VerseButton></div>}
    </VerseDialog>
  );
}
