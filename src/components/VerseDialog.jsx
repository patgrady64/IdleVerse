import { useEffect, useId, useRef } from 'react';
import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';

// Mount only while open. Native modal dialogs contain keyboard focus and make
// the rest of the document inert; keep all content inside the IdleVerse root.
export default function VerseDialog({ title, description, children, actions, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', ''); // DOM test environments without dialog support
    dialog.querySelector('[data-iv-initial-focus]')?.focus();
    return () => {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <dialog ref={dialogRef} className="iv-dialog" aria-modal="true" aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="iv-dialog-header">
        <div className="iv-dialog-mark"><VerseIcon name="spark" size={23} /></div>
        <VerseButton className="iv-icon-button" aria-label="Close dialog" onClick={onClose}><VerseIcon name="close" size={19} /></VerseButton>
      </div>
      <h2 id={titleId}>{title}</h2>
      {description && <p id={descriptionId} className="iv-dialog-description">{description}</p>}
      {children && <div className="iv-dialog-body">{children}</div>}
      {actions && <div className="iv-dialog-actions">{actions}</div>}
    </dialog>
  );
}
