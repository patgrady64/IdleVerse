import { useId } from 'react';
import { SCRATCHPAD_ID, SCRATCHPAD_LIMIT } from '../../data/activitySessions.js';
import VerseIcon from '../../components/VerseIcon.jsx';

export default function CreativeScratchpad({ activitySessions }) {
  const inputId = useId();
  const hintId = useId();
  const record = activitySessions.sessions.records.find(item => item.id === SCRATCHPAD_ID);
  const text = record?.payload.text ?? '';
  return <section className="iv-scratchpad" aria-label="Creative scratchpad">
    <div className="iv-scratchpad-head"><div><p className="iv-kicker"><VerseIcon name="pen" size={17} /> YOUR CREATIVE SPACE</p><h3>Creative scratchpad</h3></div><span className="iv-draft-label">{text ? 'Draft in progress' : 'Ready to write'}</span></div>
    <p>Write a story idea, a scene, or whatever comes to mind. Leave and return whenever you like.</p>
    <label htmlFor={inputId}>Your draft</label>
    <textarea id={inputId} aria-describedby={hintId} value={text} onChange={event => activitySessions.updateScratchpad(event.target.value)} maxLength={SCRATCHPAD_LIMIT} placeholder="What if you woke up one morning and the stars had disappeared?" rows={8} />
    <div className="iv-scratchpad-meta"><p id={hintId} role="status">{!activitySessions.durable ? 'Not saved to browser — copy your draft before closing or refreshing.' : text ? 'Saved on this browser' : 'Your draft saves automatically as you type.'}</p><span>{text.length.toLocaleString()} / {SCRATCHPAD_LIMIT.toLocaleString()} characters</span></div>
    <p className="iv-scratchpad-note">Only stored in this browser. Clearing browser data can remove your draft. Erasing all text removes it from Continue.</p>
  </section>;
}
