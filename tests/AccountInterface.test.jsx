import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { accountStorageId, createScopedStorage } from '../src/services/storage/accountScope.js';
import { THEME_STORAGE_KEY } from '../src/services/storage/preferences.js';
import { WORLD_ACTIVITY_KEY } from '../src/data/worldActivity.js';
import { loadActivityRecommendation } from '../src/data/activityRecommendation.js';
import { normalizeProfile } from '../src/services/cloud/profileSync.js';

const fake = vi.hoisted(() => ({ getService: vi.fn(), getCloud: vi.fn(), configured: true }));
vi.mock('../src/services/cloud/cloudState.js', async importOriginal => ({ ...(await importOriginal()), getIdleVerseCloudState: fake.getCloud }));
vi.mock('../src/services/cloud/publicConfig.js', async importOriginal => ({ ...(await importOriginal()), readFirebaseConfig: () => fake.configured ? { projectId: 'test-project' } : null }));
vi.mock('../src/services/cloud/authService.js', async importOriginal => ({ ...(await importOriginal()), getIdleVerseAuthService: fake.getService }));

const person = { uid: 'test-uid', email: 'explorer@example.com', displayName: 'Explorer', emailVerified: false, providers: ['password'] };
let service, observer, unsubscribe;
beforeEach(() => {
  localStorage.clear();
  fake.configured = true;
  observer = undefined;
  unsubscribe = vi.fn();
  service = {
    subscribe: vi.fn(callback => { observer = callback; callback(null); return unsubscribe; }),
    signIn: vi.fn(async () => { observer(person); return person; }),
    register: vi.fn(async () => { observer(person); return person; }),
    signInWithGoogle: vi.fn(async () => { observer({ ...person, emailVerified: true }); }),
    resetPassword: vi.fn(async () => {}),
    sendVerification: vi.fn(async () => {}),
    refreshAccount: vi.fn(async () => ({ ...person, emailVerified: true })),
    changeDisplayName: vi.fn(async (uid, displayName) => ({ ...person, uid, displayName })),
    requestAccountPasswordReset: vi.fn(async () => {}),
    signOut: vi.fn(async () => { observer(null); }),
  };
  fake.getService.mockReset().mockResolvedValue(service);
  fake.getCloud.mockReset();
});
afterEach(() => vi.clearAllMocks());

function readySignInPanel() {
  // Account initialization remounts the scoped shell. A label query alone can
  // resolve while the replacement native dialog is not yet open. Wait for
  // both the accessible modal and its visible ready-state form together.
  return waitFor(() => {
    const dialog = screen.getByRole('dialog', { name: 'Welcome to IdleVerse' });
    expect(dialog).toHaveAttribute('open');
    const panel = within(dialog);
    expect(panel.getByLabelText('Email address')).toBeVisible();
    expect(panel.getByRole('button', { name: 'Sign in to IdleVerse' })).toBeEnabled();
    return panel;
  });
}
async function openAccount() {
  render(<IdleVerseApp />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign in or create account' }));
  return readySignInPanel();
}
function fillCredentials(panel, password = 'unique-password') {
  fireEvent.change(panel.getByLabelText('Email address'), { target: { value: person.email } });
  fireEvent.change(panel.getByLabelText('Password', { exact: true }), { target: { value: password } });
}

describe('IdleVerse account interface', () => {
  it('allows unconfigured guest browsing without initializing Firebase', () => {
    fake.configured = false;
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in or create account' }));
    expect(screen.getByText(/Accounts are not configured/)).toBeInTheDocument();
    expect(fake.getService).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Continue as guest' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try an activity/i })).toBeInTheDocument();
  });
  it('signs in using email and optional remembered session, and signs out', async () => {
    const panel = await openAccount();
    fillCredentials(panel);
    fireEvent.click(panel.getByRole('checkbox', { name: 'Remember me' }));
    fireEvent.click(panel.getByRole('button', { name: 'Sign in to IdleVerse' }));
    await screen.findByText(person.email);
    expect(service.signIn).toHaveBeenCalledWith(person.email, 'unique-password', { remember: true });
    expect(screen.getByRole('button', { name: 'Your account' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await screen.findByRole('button', { name: 'Sign in to IdleVerse' });
    expect(service.signOut).toHaveBeenCalledTimes(1);
  });
  it('rejects mismatched passwords then registers matching passwords', async () => {
    const panel = await openAccount();
    fireEvent.click(panel.getByRole('button', { name: 'Create account', exact: true }));
    fillCredentials(panel);
    fireEvent.change(panel.getByLabelText('Confirm password'), { target: { value: 'wrong-password' } });
    fireEvent.click(panel.getByRole('button', { name: 'Create your account' }));
    expect(panel.getByRole('alert')).toHaveTextContent('Passwords do not match');
    expect(service.register).not.toHaveBeenCalled();
    fireEvent.change(panel.getByLabelText('Confirm password'), { target: { value: 'unique-password' } });
    fireEvent.click(panel.getByRole('button', { name: 'Create your account' }));
    await screen.findByText(person.email);
    expect(service.register).toHaveBeenCalledWith(person.email, 'unique-password', { remember: false });
  });
  it('keeps the sign-in dialog open when a pending guest session resolves', async () => {
    service.subscribe.mockImplementationOnce(callback => { observer = callback; return unsubscribe; });
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in or create account' }));
    expect(await screen.findByText(/Connecting to accounts/)).toBeVisible();
    await waitFor(() => expect(service.subscribe).toHaveBeenCalledTimes(1));
    act(() => observer(null));
    const panel = await readySignInPanel();
    expect(panel.getByLabelText('Password', { exact: true })).toHaveAttribute('type', 'password');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
  it('supports password visibility and clears the password on changing mode', async () => {
    const panel = await openAccount();
    fillCredentials(panel);
    fireEvent.click(panel.getByRole('button', { name: 'Show password' }));
    expect(panel.getByLabelText('Password', { exact: true })).toHaveAttribute('type', 'text');
    fireEvent.click(panel.getByRole('button', { name: 'Create account', exact: true }));
    expect(panel.getByLabelText('Password', { exact: true })).toHaveValue('');
    expect(panel.getByLabelText('Password', { exact: true })).toHaveAttribute('type', 'password');
  });
  it('uses Google sign-in and reflects verified account state', async () => {
    const panel = await openAccount();
    fireEvent.click(panel.getByRole('button', { name: 'Continue with Google' }));
    await screen.findByText('Email verified');
    expect(service.signInWithGoogle).toHaveBeenCalledWith({ remember: false });
  });
  it('requests a password reset without disclosing account existence', async () => {
    const panel = await openAccount();
    fireEvent.click(panel.getByRole('button', { name: 'Forgot password?' }));
    fireEvent.change(panel.getByLabelText('Email address'), { target: { value: person.email } });
    fireEvent.click(panel.getByRole('button', { name: 'Send reset email' }));
    await panel.findByText(/If an account exists/);
    expect(service.resetPassword).toHaveBeenCalledWith(person.email);
  });
  it('shows friendly sign-in errors without raw payloads or retaining the password', async () => {
    service.signIn.mockRejectedValueOnce({ code: 'auth/invalid-credential', message: 'private raw payload' });
    const panel = await openAccount();
    fillCredentials(panel);
    fireEvent.click(panel.getByRole('button', { name: 'Sign in to IdleVerse' }));
    expect(await panel.findByRole('alert')).toHaveTextContent(/Sign-in failed/);
    expect(panel.queryByText('private raw payload')).not.toBeInTheDocument();
    expect(panel.getByLabelText('Password', { exact: true })).toHaveValue('');
  });
  it('requests verification and refreshes the verified account status', async () => {
    const panel = await openAccount();
    fillCredentials(panel);
    fireEvent.click(panel.getByRole('button', { name: 'Sign in to IdleVerse' }));
    const verify = await screen.findByRole('button', { name: 'Send verification email' });
    await waitFor(() => expect(verify).toBeEnabled());
    fireEvent.click(verify);
    await screen.findByText(/Verification email requested/);
    expect(service.sendVerification).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Check verification' }));
    await screen.findByText('Email verified', { exact: true });
    expect(service.refreshAccount).toHaveBeenCalledTimes(1);
  });
  it('restores an existing account and unsubscribes on unmount', async () => {
    service.subscribe.mockImplementationOnce(callback => { callback(person); return unsubscribe; });
    const { unmount } = render(<IdleVerseApp />);
    fireEvent.click(await screen.findByRole('button', { name: 'Your account' }));
    expect(screen.getByText(person.email)).toBeInTheDocument();
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
  it('can retry a failed Firebase connection without blocking guest access', async () => {
    fake.getService.mockRejectedValueOnce({ code: 'auth/network-request-failed' });
    render(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in or create account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not connect/);
    fireEvent.click(screen.getByRole('button', { name: 'Retry connection' }));
    await screen.findByLabelText('Email address');
    await waitFor(() => expect(fake.getService).toHaveBeenCalledTimes(2));
  });
});


describe('Account-local application state', () => {
  const scopeFor = uid => createScopedStorage(accountStorageId('test-project', uid));
  const second = { ...person, uid: 'second-uid', email: 'second@example.com' };
  async function ready() {
    await waitFor(() => expect(service.subscribe).toHaveBeenCalled());
  }
  function switchTo(account) { act(() => observer(account)); }
  const arcade = () => screen.getByRole('button', { name: 'Favorite The Arcade' });
  it('keeps guest and two account favorites separate across identity changes', async () => {
    render(<IdleVerseApp />);
    await ready();
    fireEvent.click(arcade());
    expect(arcade()).toHaveAttribute('aria-pressed', 'true');
    switchTo(person);
    expect(arcade()).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Favorite The Art Studio' }));
    switchTo(second);
    expect(screen.getByRole('button', { name: 'Favorite The Art Studio' })).toHaveAttribute('aria-pressed', 'false');
    switchTo(null);
    expect(arcade()).toHaveAttribute('aria-pressed', 'true');
    switchTo(person);
    expect(screen.getByRole('button', { name: 'Favorite The Art Studio' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(scopeFor(person.uid).getItem(WORLD_ACTIVITY_KEY)).favorites).toEqual(['coloring']);
  });
  it('restores the active identity theme without copying guest settings', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'ocean');
    scopeFor(person.uid).setItem(THEME_STORAGE_KEY, 'aurora');
    const { container } = render(<IdleVerseApp />);
    await ready();
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'ocean');
    switchTo(person);
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'aurora');
    switchTo(second);
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'midnight');
    switchTo(null);
    expect(container.querySelector('.iv-root')).toHaveAttribute('data-iv-theme', 'ocean');
  });
  it('isolates scratchpad drafts when switching users on the same world', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/workshop'] });
    await ready();
    fireEvent.change(await screen.findByLabelText('Your draft'), { target: { value: 'guest draft' } });
    switchTo(person);
    expect(await screen.findByLabelText('Your draft')).toHaveValue('');
    fireEvent.change(screen.getByLabelText('Your draft'), { target: { value: 'account draft' } });
    switchTo(second);
    expect(await screen.findByLabelText('Your draft')).toHaveValue('');
    switchTo(null);
    expect(await screen.findByLabelText('Your draft')).toHaveValue('guest draft');
    switchTo(person);
    expect(await screen.findByLabelText('Your draft')).toHaveValue('account draft');
  });
  it('isolates directory exclusions and retains them when returning to an account', async () => {
    render(<IdleVerseApp />, { initialEntries: ['/rabbit-hole'] });
    await ready();
    switchTo(person);
    fireEvent.click(await screen.findByRole('button', { name: 'Block The Useless Web' }));
    expect(loadActivityRecommendation(scopeFor(person.uid)).blockedIds).toContain('useless-web');
    expect(loadActivityRecommendation().blockedIds).toEqual([]);
    switchTo(second);
    expect(await screen.findByRole('button', { name: 'Block The Useless Web' })).toBeInTheDocument();
    switchTo(person);
    await screen.findByRole('region', { name: 'Website directory' });
    expect(screen.queryByRole('button', { name: 'Block The Useless Web' })).not.toBeInTheDocument();
  });
});


describe('Account cloud sync controls', () => {
  async function openVerifiedAccount() {
    service.subscribe.mockImplementationOnce(callback => { callback({ ...person, emailVerified: true }); return unsubscribe; });
    render(<IdleVerseApp />);
    fireEvent.click(await screen.findByRole('button', { name: 'Your account' }));
    return within(await screen.findByRole('dialog', { name: 'Your IdleVerse account' }));
  }
  it('does not access cloud storage until explicit opt-in, then saves the correct UID', async () => {
    const cloud = { read: vi.fn().mockResolvedValue(null), save: vi.fn().mockResolvedValue(1) };
    fake.getCloud.mockResolvedValue(cloud);
    const panel = await openVerifiedAccount();
    expect(fake.getCloud).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole('button', { name: 'Enable cloud sync' }));
    await panel.findByText('Progress saved to the cloud.');
    expect(cloud.read).toHaveBeenCalledWith(person.uid, 'localProfile');
    expect(cloud.save).toHaveBeenCalledWith(person.uid, 'localProfile', expect.objectContaining({ version: 1 }), 0);
    fireEvent.click(panel.getByRole('button', { name: 'Pause sync' }));
    expect(panel.getByRole('button', { name: 'Enable cloud sync' })).toBeEnabled();
  });
  it('requires explicit confirmation before replacing an existing remote version', async () => {
    const value = normalizeProfile({ version: 1, local: { [THEME_STORAGE_KEY]: 'ocean' } });
    const cloud = { read: vi.fn().mockResolvedValue({ revision: 3, value }), save: vi.fn().mockResolvedValue(4) };
    fake.getCloud.mockResolvedValue(cloud);
    const panel = await openVerifiedAccount();
    fireEvent.click(panel.getByRole('button', { name: 'Enable cloud sync' }));
    await panel.findByText('Review cloud progress');
    expect(cloud.save).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole('button', { name: 'Keep this browser' }));
    expect(cloud.save).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole('button', { name: 'Confirm', exact: true }));
    await panel.findByText('This browser’s progress is now saved to the cloud.');
    expect(cloud.save).toHaveBeenCalledWith(person.uid, 'localProfile', expect.objectContaining({ version: 1 }), 3);
  });
});


describe('Private explorer profile', () => {
  async function openSignedIn(account = person) {
    service.subscribe.mockImplementationOnce(callback => { observer = callback; callback(account); return unsubscribe; });
    render(<IdleVerseApp />);
    fireEvent.click(await screen.findByRole('button', { name: 'Your account' }));
    return within(await screen.findByRole('dialog', { name: 'Your IdleVerse account' }));
  }
  it('edits the display name and updates the visible account without accessing Firestore', async () => {
    const panel = await openSignedIn();
    fireEvent.click(panel.getByRole('button', { name: 'Edit display name' }));
    fireEvent.change(panel.getByLabelText('Display name'), { target: { value: 'Nova' } });
    fireEvent.click(panel.getByRole('button', { name: 'Save display name' }));
    await panel.findByText('Display name saved.');
    expect(panel.getByText('Nova')).toBeInTheDocument();
    expect(service.changeDisplayName).toHaveBeenCalledWith(person.uid, 'Nova');
    expect(fake.getCloud).not.toHaveBeenCalled();
  });
  it('requires confirmation before requesting a password reset', async () => {
    const panel = await openSignedIn();
    fireEvent.click(panel.getByRole('button', { name: /Reset account password/ }));
    expect(service.requestAccountPasswordReset).not.toHaveBeenCalled();
    fireEvent.click(panel.getByRole('button', { name: 'Cancel' }));
    fireEvent.click(panel.getByRole('button', { name: /Reset account password/ }));
    fireEvent.click(panel.getByRole('button', { name: 'Send password reset email' }));
    await panel.findByText(/Password reset email requested/);
    expect(service.requestAccountPasswordReset).toHaveBeenCalledWith(person.uid);
  });
  it('shows provider guidance instead of password reset for Google-only accounts', async () => {
    const panel = await openSignedIn({ ...person, providers: ['google.com'], emailVerified: true });
    expect(panel.getByText('Sign-in methods: Google')).toBeInTheDocument();
    expect(panel.queryByRole('button', { name: /Reset account password/ })).not.toBeInTheDocument();
    expect(panel.getByText(/Manage your password with your sign-in provider/)).toBeInTheDocument();
  });
  it('opens scoped local data management from the profile', async () => {
    const panel = await openSignedIn();
    fireEvent.click(panel.getByRole('button', { name: 'Manage local data and backups' }));
    expect(await screen.findByRole('dialog', { name: 'Data management' })).toBeInTheDocument();
    expect(fake.getCloud).not.toHaveBeenCalled();
  });
});
