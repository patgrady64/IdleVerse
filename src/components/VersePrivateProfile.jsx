import { useId, useState } from 'react';
import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';
import { useStorageScope } from '../services/storage/StorageScope.jsx';
import { privateProfileMetrics } from '../data/privateProfile.js';

export default function VersePrivateProfile({ account, pending, onSave, onResetPassword, onManageData, dataBusy }) {
  const id = useId();
  const { storage } = useStorageScope();
  const [draft, setDraft] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const metrics = privateProfileMetrics(storage);
  const passwordAccount = account.providers?.includes('password') && Boolean(account.email);
  const providerNames = (account.providers ?? []).map(provider => provider === 'google.com' ? 'Google' : provider === 'password' ? 'Email and password' : 'Other provider');
  return <section className="iv-private-profile" aria-label="Private explorer profile">
    <div className="iv-profile-hero">
      <span className="iv-account-avatar"><VerseIcon name="user" size={30}/></span>
      <div className="iv-profile-identity"><span className="iv-profile-eyebrow">EXPLORER PROFILE · PRIVATE</span><strong>{account.displayName || 'IdleVerse explorer'}</strong><p>{account.email || 'Signed in'}</p></div>
    </div>
    {draft === null ? <VerseButton variant="secondary" disabled={pending} onClick={() => setDraft(account.displayName || '')}><VerseIcon name="pen" size={16}/> Edit display name</VerseButton> : <form className="iv-account-form" onSubmit={event => { event.preventDefault(); void onSave(draft); }}>
      <label htmlFor={`${id}-name`}>Display name</label>
      <input id={`${id}-name`} type="text" autoComplete="nickname" value={draft} maxLength={80} required disabled={pending} onChange={event => setDraft(event.target.value)}/>
      <p className="iv-account-hint">2–40 characters. This is not a unique username. Your profile is not public.</p>
      <div className="iv-account-actions"><VerseButton disabled={pending} variant="secondary" onClick={() => setDraft(null)}>Done editing</VerseButton><VerseButton disabled={pending || draft.trim() === (account.displayName || '')} type="submit" variant="primary">Save display name</VerseButton></div>
    </form>}
    <div className="iv-profile-section"><h3>Your activity</h3><p className="iv-account-hint">Saved on this browser for this account. Recent launches are clicks, not completed activities.</p>
      <dl className="iv-profile-metrics">
        {[['Favorite worlds', metrics.favorites, 'star'], ['Liked activities', metrics.likes, 'thumbs-up'], ['Blocked activities', metrics.exclusions, 'thumbs-down'], ['Recent launches', metrics.recentLaunches, 'history'], ['Recorded visits', metrics.visits, 'orbit'], ['Recorded visible time', metrics.visibleTime, 'spark']].map(([label, value, icon]) => <div key={label}><dt><VerseIcon name={icon} size={15}/>{label}</dt><dd>{value}</dd></div>)}
      </dl><p className="iv-account-hint">Activity tracking is {metrics.tracking ? 'on' : 'off'}. Recorded totals may be incomplete.</p>
    </div>
    <div className="iv-profile-section"><h3>Account access</h3><p className="iv-account-hint">Sign-in methods: {providerNames.join(', ') || 'Not available'}</p>
      {passwordAccount && (confirmReset ? <div className="iv-cloud-review"><strong>Send a password reset email?</strong><p className="iv-account-hint">Firebase will send instructions to your account email.</p><div className="iv-account-actions"><VerseButton variant="secondary" disabled={pending} onClick={() => setConfirmReset(false)}>Cancel</VerseButton><VerseButton variant="primary" disabled={pending} onClick={() => { setConfirmReset(false); void onResetPassword(); }}>Send password reset email</VerseButton></div></div> : <VerseButton variant="secondary" disabled={pending} onClick={() => setConfirmReset(true)}>Reset account password…</VerseButton>)}
      {!passwordAccount && <p className="iv-account-hint">Manage your password with your sign-in provider.</p>}
      {onManageData && <VerseButton variant="secondary" disabled={pending || dataBusy} onClick={onManageData}>Manage local data and backups</VerseButton>}
      <p className="iv-account-hint">Local reset does not delete your account or cloud data. Account deletion is not available yet.</p>
    </div>
  </section>;
}
