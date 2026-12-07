import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';

// Keep the live region mounted so changes are announced. Notifications are
// non-blocking and stay visible until dismissed; no reading-time limit.
export default function VerseToast({ message, onDismiss }) {
  return (
    <div className={`iv-toast-region${message ? ' iv-toast-visible' : ''}`}>
      {message && <span className="iv-toast-mark" aria-hidden="true">✓</span>}
      <div role="status" aria-live="polite" aria-atomic="true" className="iv-toast-message">
        {message && <><strong>{message.title}</strong><span>{message.description}</span></>}
      </div>
      {message && <VerseButton className="iv-icon-button" aria-label="Dismiss notification" onClick={onDismiss}><VerseIcon name="close" size={17} /></VerseButton>}
    </div>
  );
}
