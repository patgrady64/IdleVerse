import { cloneElement, useId, useState } from 'react';

// Pass a single focusable child. Tooltip is descriptive, never interactive.
export default function VerseTooltip({ text, children }) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = (hover || focus) && !dismissed;
  const describedBy = [children.props['aria-describedby'], id].filter(Boolean).join(' ');
  return (
    <span className="iv-tooltip-anchor"
      onMouseEnter={() => { setHover(true); setDismissed(false); }}
      onMouseLeave={() => setHover(false)}
      onFocus={() => { setFocus(true); setDismissed(false); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false); }}
      onKeyDown={event => { if (event.key === 'Escape' && visible) { setDismissed(true); event.stopPropagation(); } }}>
      {cloneElement(children, { 'aria-describedby': describedBy })}
      <span id={id} role="tooltip" className="iv-tooltip" hidden={!visible}>{text}</span>
    </span>
  );
}
