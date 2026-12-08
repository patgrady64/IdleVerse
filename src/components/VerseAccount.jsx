import { useId, useState, useRef } from 'react';
import VerseDialog from './VerseDialog.jsx';
import VerseButton from './VerseButton.jsx';
import VerseIcon from './VerseIcon.jsx';
import VersePrivateProfile from './VersePrivateProfile.jsx';
import { normalizeAuthError } from '../services/cloud/authService.js';

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.2 3.6l6.85-6.85C35.89 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.23 5.48-4.74 7.18l7.73 6C44.45 38.03 46.98 31.87 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59C10.05 27.14 9.77 25.59 9.77 24s.27-3.14.77-4.59l-7.98-6.19C.93 16.46 0 20.13 0 24s.93 7.54 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6C30.02 37.65 27.26 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>;
}

export default function VerseAccount({ auth, sync, onClose, onManageData }) {
  const id = useId();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmSync, setConfirmSync] = useState(null);
  const syncBusy = sync?.status === 'working' || sync?.status === 'applying';
  const applying = sync?.status === 'applying';
  const close = () => { if (!applying && !busy.current) onClose(); };
  const busy = useRef(false);
  const { account, service, status } = auth;
  const ready = status === 'ready';

  function changeMode(next) {
    setMode(next); setPassword(''); setConfirm(''); setShow(false); setError(''); setNotice('');
  }
  async function perform(operation) {
    if (busy.current || !service) return;
    busy.current = true; setPending(true); setError(''); setNotice('');
    try { await operation(); }
    catch (failure) { setError(normalizeAuthError(failure).message); }
    finally { busy.current = false; setPending(false); }
  }
  function submit(event) {
    event.preventDefault();
    if (mode === 'register' && password !== confirm) { setError('Passwords do not match.'); return; }
    const address = email;
    const secret = password;
    setPassword(''); setConfirm(''); setShow(false);
    void perform(async () => {
      if (mode === 'reset') {
        await service.resetPassword(address);
        setNotice('If an account exists for that address, a password reset email has been requested.');
      } else if (mode === 'register') {
        await service.register(address, secret, { remember });
        setNotice('Account created. You can request a verification email below.');
      } else {
        await service.signIn(address, secret, { remember });
      }
    });
  }
  const title = account ? 'Your IdleVerse account' : mode === 'register' ? 'Begin your adventure' : mode === 'reset' ? 'Reset your password' : 'Welcome to IdleVerse';
  return <VerseDialog title={title} description={account ? 'Manage your identity and saved progress.' : 'One account. Infinite possibilities.'} onClose={close}>
    <div className="iv-account">
      {status === 'unconfigured' ? <p className="iv-account-note">Accounts are not configured on this installation. You can keep exploring as a guest.</p> : status === 'loading' ? <p role="status" className="iv-account-note">Connecting to accounts… Saved progress will load when your identity is confirmed.</p> : status === 'error' ? <><p role="alert" className="iv-account-error">{auth.error}</p><VerseButton variant="secondary" onClick={auth.retry}>Retry connection</VerseButton></> : null}
      {ready && account && <>
        <VersePrivateProfile account={account} pending={pending} onSave={name => perform(async () => {
          const updated = await service.changeDisplayName(account.uid, name);
          auth.refresh(updated); setNotice('Display name saved.');
        })} onResetPassword={() => perform(async () => {
          await service.requestAccountPasswordReset(account.uid); setNotice('Password reset email requested. Check your inbox.');
        })} onManageData={onManageData} dataBusy={syncBusy}/>
        <div className="iv-account-note"><strong>{account.emailVerified ? 'Email verified' : 'Email not verified'}</strong>{!account.emailVerified && <p>Verify your address to use cloud saves.</p>}</div>
        {!account.emailVerified && account.email && <div className="iv-account-actions"><VerseButton disabled={pending} variant="secondary" onClick={() => perform(async () => { await service.sendVerification(); setNotice('Verification email requested. Check your inbox.'); })}>Send verification email</VerseButton><VerseButton disabled={pending} variant="ghost" onClick={() => perform(async () => { const updated = await service.refreshAccount(); auth.refresh(updated); setNotice(updated?.emailVerified ? 'Email verified.' : 'Verification has not completed yet.'); })}>Check verification</VerseButton></div>}
        {sync?.available && <section className="iv-cloud-panel" aria-label="Cloud progress">
          <div className="iv-cloud-heading"><div><strong>Cloud progress</strong><p>{sync.enabled ? 'Automatic uploads enabled on this browser' : 'Sync is off on this browser'}</p></div><span className="iv-cloud-indicator" data-enabled={sync.enabled}>{sync.enabled ? 'On' : 'Off'}</span></div>
          <p className="iv-account-hint">Sync preferences, favorites, likes, blocked activities, history, statistics and your scratchpad. Other database records and artwork stay local. Changes upload about once a minute while IdleVerse is visible.</p>
          <div className="iv-account-actions">{sync.enabled ? <><VerseButton variant="primary" disabled={syncBusy} onClick={sync.check}>Check cloud now</VerseButton><VerseButton variant="secondary" disabled={syncBusy} onClick={() => sync.pause()}>Pause sync</VerseButton></> : <VerseButton variant="primary" disabled={syncBusy} onClick={sync.enable}>Enable cloud sync</VerseButton>}</div>
          {sync.message && <p className="iv-account-note" role={sync.status === 'error' ? 'alert' : 'status'}>{sync.message}</p>}
          {sync.review && <div className="iv-cloud-review"><strong>Review cloud progress</strong><p className="iv-account-hint">Choose a whole version; the two versions are not merged. Your choice may replace saved favorites, exclusions, history and drafts.</p><div className="iv-account-actions"><VerseButton variant="secondary" disabled={syncBusy} onClick={() => setConfirmSync('local')}>Keep this browser</VerseButton><VerseButton variant="secondary" disabled={syncBusy || !sync.isOverview || !sync.review.remote} onClick={() => setConfirmSync('cloud')}>Use cloud version</VerseButton></div>{!sync.isOverview && <p className="iv-account-hint">Return to Overview before restoring cloud progress.</p>}</div>}
          <VerseButton variant="ghost" disabled={syncBusy || !sync.isOverview} onClick={() => setConfirmSync('guest')}>Copy guest progress…</VerseButton>
          {confirmSync && <div className="iv-cloud-review"><strong>{confirmSync === 'guest' ? 'Copy guest progress?' : confirmSync === 'local' ? 'Replace cloud progress?' : 'Replace browser progress?'}</strong><p className="iv-account-hint">{confirmSync === 'guest' ? 'Copy guest data into fields still at their default values. Existing non-default account fields and guest data are preserved.' : 'This replaces the selected version, not merges it. Export a local backup first if needed.'}</p><div className="iv-account-actions"><VerseButton variant="secondary" onClick={() => setConfirmSync(null)}>Cancel</VerseButton><VerseButton variant="primary" disabled={syncBusy || (confirmSync !== 'guest' && !sync.review)} onClick={() => { const choice = confirmSync; setConfirmSync(null); if (choice === 'guest') sync.copyGuest(); else sync.resolve(choice); }}>Confirm</VerseButton></div></div>}
        </section>}
        <VerseButton disabled={pending || applying} variant="secondary" onClick={() => perform(async () => { await service.signOut(); changeMode('login'); setEmail(''); setNotice('Signed out.'); })}>Sign out</VerseButton>
      </>}
      {ready && !account && <>
        {mode !== 'reset' && <><div className="iv-account-tabs" role="group" aria-label="Account mode"><VerseButton disabled={pending} aria-pressed={mode === 'login'} onClick={() => changeMode('login')}>Sign in</VerseButton><VerseButton disabled={pending} aria-pressed={mode === 'register'} onClick={() => changeMode('register')}>Create account</VerseButton></div><VerseButton className="iv-account-google" variant="secondary" disabled={pending} onClick={() => perform(() => service.signInWithGoogle({ remember }))}><GoogleMark/> Continue with Google</VerseButton><div className="iv-account-divider">or continue with email</div></>}
        <form className="iv-account-form" onSubmit={submit}>
          <label htmlFor={`${id}-email`}>Email address</label><input id={`${id}-email`} data-iv-initial-focus type="email" autoComplete="email" placeholder="you@example.com" value={email} disabled={pending} required onChange={event => setEmail(event.target.value)}/>
          {mode !== 'reset' && <><label htmlFor={`${id}-password`}>Password</label><div className="iv-account-password"><input id={`${id}-password`} type={show ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} disabled={pending} required minLength={mode === 'register' ? 6 : undefined} onChange={event => setPassword(event.target.value)}/><VerseButton className="iv-account-reveal" disabled={pending} aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(value => !value)}>{show ? 'Hide' : 'Show'}</VerseButton></div></>}
          {mode === 'register' && <><label htmlFor={`${id}-confirm`}>Confirm password</label><input id={`${id}-confirm`} type={show ? 'text' : 'password'} autoComplete="new-password" required minLength={6} value={confirm} disabled={pending} onChange={event => setConfirm(event.target.value)}/><p className="iv-account-hint">At least six characters; use a unique, strong password.</p></>}
          {mode !== 'reset' && <div className="iv-account-options"><label className="iv-account-check"><input type="checkbox" checked={remember} disabled={pending} onChange={event => setRemember(event.target.checked)}/> Remember me</label>{mode === 'login' && <VerseButton disabled={pending} className="iv-account-text" onClick={() => changeMode('reset')}>Forgot password?</VerseButton>}</div>}
          <VerseButton type="submit" variant="primary" disabled={pending}>{mode === 'register' ? 'Create your account' : mode === 'reset' ? 'Send reset email' : 'Sign in to IdleVerse'}</VerseButton>
        </form>
        {mode === 'reset' && <VerseButton variant="ghost" disabled={pending} onClick={() => changeMode('login')}>Back to sign in</VerseButton>}
      </>}
      {pending && <p role="status" className="iv-account-hint">Working…</p>}
      {error && <p role="alert" className="iv-account-error">{error}</p>}
      {notice && <p role="status" className="iv-account-note">{notice}</p>}
      <p className="iv-account-privacy"><VerseIcon name="info" size={17}/> Guest and signed-in activity data are stored separately on this browser. Cloud sync is optional and must be enabled for each browser. Local data is not encrypted; avoid shared devices for private progress.</p>
      <VerseButton variant="ghost" disabled={applying || pending} onClick={close}>{account ? 'Back to IdleVerse' : pending ? 'Close account panel' : 'Continue as guest'}</VerseButton>
    </div>
  </VerseDialog>;
}
