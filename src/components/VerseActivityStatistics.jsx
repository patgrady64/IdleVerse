import VerseButton from './VerseButton.jsx';
import VerseSectionHeading from './VerseSectionHeading.jsx';
import VerseIcon from './VerseIcon.jsx';
import { formatDuration, summarizeStatistics } from '../data/activityStatistics.js';

export default function VerseActivityStatistics({ tracker, onClear }) {
  const { statistics, durable, setEnabled } = tracker;
  const summary = summarizeStatistics(statistics);
  const peak = Math.max(1, ...summary.week.map(day => day.visits));
  return <section className="iv-activity-statistics" aria-label="Activity statistics">
    <VerseSectionHeading eyebrow="YOUR EXPLORATION IN NUMBERS" title="Activity statistics" aside={statistics.enabled ? 'Local tracking on' : 'Tracking off'} />
    <div className="iv-stats-controls">
      <p>Optional, private statistics stored in this browser. Time is estimated while a world page is visible, not a measure of active play.</p>
      <div><VerseButton variant="secondary" aria-label="Track activity statistics" aria-pressed={statistics.enabled} onClick={() => setEnabled(!statistics.enabled)}>{statistics.enabled ? 'Tracking: On' : 'Enable tracking'}</VerseButton><VerseButton variant="ghost" onClick={onClear} disabled={!summary.visits && !summary.milliseconds}>Clear statistics</VerseButton></div>
    </div>
    {!durable && <p role="status" className="iv-save-warning">Statistics are available for this session only. Browser storage is unavailable.</p>}
    {!statistics.enabled && <p className="iv-stats-note">Tracking is paused. Enable it to record future world visits and visible time. Existing favorites and recent history are independent.</p>}
    <div className="iv-stats-metrics">
      <div><span>World visits</span><strong data-testid="iv-total-visits">{summary.visits.toLocaleString()}</strong></div>
      <div><span>Visible world time</span><strong>{formatDuration(summary.milliseconds)}</strong></div>
      <div><span>Worlds explored</span><strong>{summary.ranked.length} / 10</strong></div>
    </div>
    <div className="iv-stats-grid">
      <div className="iv-stats-panel"><h3>Last 7 days</h3><p>World visits by local calendar day</p><div className="iv-stats-chart" role="group" aria-label="World visits over the last seven days">{summary.week.map(day => <div key={day.key} className="iv-stats-day" title={`${day.key}: ${day.visits} visits`}><span>{day.visits}</span><div className="iv-stats-bar-track"><div className="iv-stats-bar" style={{ height: `${day.visits / peak * 100}%` }} /></div><small>{day.label}</small></div>)}</div></div>
      <div className="iv-stats-panel"><h3>Most visited worlds</h3><p>Ranked by recorded visits</p>{summary.ranked.length ? <ol className="iv-stats-ranking">{summary.ranked.slice(0, 5).map(world => <li key={world.id}><span className={`iv-world-color iv-${world.color}`}><VerseIcon name={world.icon} size={18} /></span><span><strong>{world.name}</strong><small>{formatDuration(world.milliseconds)} visible time</small></span><b>{world.visits}</b></li>)}</ol> : <p className="iv-stats-note">No recorded visits yet. Enable tracking and explore a world to get started.</p>}</div>
    </div>
  </section>;
}
