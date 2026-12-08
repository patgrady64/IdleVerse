import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from './renderWithRouter.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';

const fake = vi.hoisted(() => ({ getService: vi.fn(), configured: true }));
vi.mock('../src/services/cloud/publicConfig.js', async importOriginal => ({ ...(await importOriginal()), readFirebaseConfig: () => fake.configured ? { projectId: 'test-project' } : null }));
vi.mock('../src/services/cloud/authService.js', async importOriginal => ({ ...(await importOriginal()), getIdleVerseAuthService: fake.getService }));

const person = { uid: 'test-uid', email: 'explorer@example.com', displayName: 'Explorer', emailVerified: false, providers: ['password'] };
let service, observer, unsubscribe;
beforeEach(() => {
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
    signOut: vi.fn(async () => { observer(null); }),
  };
  fake.getService.mockReset().mockResolvedValue(service);
});
afterEach(() => vi.clearAllMocks());

async function openAccount() {
  render(<IdleVerseApp />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign in or create account' }));
  await screen.findByLabelText('Email address');
  return within(screen.getByRole('dialog'));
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
    await panel.findByText(person.email);
    expect(service.signIn).toHaveBeenCalledWith(person.email, 'unique-password', { remember: true });
    expect(screen.getByRole('button', { name: 'Your account' })).toBeInTheDocument();
    fireEvent.click(panel.getByRole('button', { name: 'Sign out' }));
    await panel.findByRole('button', { name: 'Sign in to IdleVerse' });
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
    await panel.findByText(person.email);
    expect(service.register).toHaveBeenCalledWith(person.email, 'unique-password', { remember: false });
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
    await panel.findByText('Email verified');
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
    const verify = await panel.findByRole('button', { name: 'Send verification email' });
    await waitFor(() => expect(verify).toBeEnabled());
    fireEvent.click(verify);
    await panel.findByText(/Verification email requested/);
    expect(service.sendVerification).toHaveBeenCalledTimes(1);
    fireEvent.click(panel.getByRole('button', { name: 'Check verification' }));
    await panel.findByText('Email verified', { exact: true });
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
