import { useId } from 'react';
import VerseDialog from './VerseDialog.jsx';
import VerseButton from './VerseButton.jsx';
import { DEFAULT_THEME, themes } from '../data/themes.js';

export default function VerseSettings({ theme, onThemeChange, motionEnabled, onMotionChange, onClose }) {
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
    </VerseDialog>
  );
}
