import { describe, expect, it, vi } from 'vitest';
import { createAuthService, getIdleVerseAuthService, normalizeAuthError, toAccount } from '../src/services/cloud/authService.js';

const user = { uid: 'test-user', email: 'test@example.com', displayName: 'Tester', photoURL: null, emailVerified: false, providerData: [{ providerId: 'password' }], refreshToken: 'private-token' };

function fixture() {
  const auth = { currentUser: null, authStateReady: vi.fn().mockResolvedValue(undefined) };
  const unsubscribe = vi.fn();
  const setCustomParameters = vi.fn();
  class GoogleAuthProvider { setCustomParameters = setCustomParameters; }
  const sdk = {
    browserLocalPersistence: {}, browserSessionPersistence: {}, GoogleAuthProvider,
    setPersistence: vi.fn().mockResolvedValue(undefined),
    signInWithEmailAndPassword: vi.fn().mockResolvedValue({ user }),
    createUserWithEmailAndPassword: vi.fn().mockResolvedValue({ user }),
    signInWithPopup: vi.fn().mockResolvedValue({ user }),
    sendPasswordResetEmail: vi.fn().mockResolvedValue(undefined),
    sendEmailVerification: vi.fn().mockResolvedValue(undefined),
    reload: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    onAuthStateChanged: vi.fn().mockReturnValue(unsubscribe),
  };
  return { auth, sdk, service: createAuthService(auth, sdk), unsubscribe, setCustomParameters };
}

describe('IdleVerse authentication service', () => {
  it('rejects incomplete configuration before Firebase initialization', async () => {
    await expect(getIdleVerseAuthService(null)).rejects.toMatchObject({ code: 'auth/not-configured' });
  });
  it('projects account data without exposing SDK credentials or tokens', () => {
    expect(toAccount(null)).toBeNull();
    expect(toAccount(user)).toEqual({ uid: 'test-user', email: 'test@example.com', displayName: 'Tester', photoURL: null, emailVerified: false, providers: ['password'] });
    expect(Object.isFrozen(toAccount(user))).toBe(true);
  });
  it('observes sign-in and sign-out and returns the unsubscribe function', () => {
    const { service, sdk, unsubscribe } = fixture();
    const listener = vi.fn();
    expect(service.subscribe(listener)).toBe(unsubscribe);
    const callback = sdk.onAuthStateChanged.mock.calls[0][1];
    callback(user); callback(null);
    expect(listener.mock.calls).toEqual([[toAccount(user)], [null]]);
  });
  it('signs in with trimmed email, unchanged password and session persistence by default', async () => {
    const { service, auth, sdk } = fixture();
    expect(await service.signIn(' test@example.com ', ' secret ')).toEqual(toAccount(user));
    expect(auth.authStateReady).toHaveBeenCalledOnce();
    expect(sdk.setPersistence).toHaveBeenCalledWith(auth, sdk.browserSessionPersistence);
    expect(sdk.signInWithEmailAndPassword).toHaveBeenCalledWith(auth, 'test@example.com', ' secret ');
    expect(sdk.setPersistence.mock.invocationCallOrder[0]).toBeLessThan(sdk.signInWithEmailAndPassword.mock.invocationCallOrder[0]);
  });
  it('registers an account with optional remembered persistence', async () => {
    const { service, auth, sdk } = fixture();
    expect(await service.register('test@example.com', 'password123', { remember: true })).toEqual(toAccount(user));
    expect(sdk.setPersistence).toHaveBeenCalledWith(auth, sdk.browserLocalPersistence);
    expect(sdk.createUserWithEmailAndPassword).toHaveBeenCalledWith(auth, 'test@example.com', 'password123');
  });
  it('validates input before accessing Firebase', async () => {
    const { service, sdk } = fixture();
    await expect(service.signIn('bad', 'secret')).rejects.toMatchObject({ code: 'auth/invalid-email' });
    await expect(service.signIn('test@example.com', '')).rejects.toMatchObject({ code: 'auth/missing-password' });
    await expect(service.register('test@example.com', '123')).rejects.toMatchObject({ code: 'auth/weak-password' });
    expect(sdk.setPersistence).not.toHaveBeenCalled();
  });
  it('requires sign-out before replacing an existing account', async () => {
    const { service, auth, sdk } = fixture();
    auth.currentUser = user;
    await expect(service.signIn('other@example.com', 'password')).rejects.toMatchObject({ code: 'auth/already-signed-in' });
    expect(sdk.setPersistence).not.toHaveBeenCalled();
  });
  it('uses Google popup authentication and an explicit account chooser', async () => {
    const { service, auth, sdk, setCustomParameters } = fixture();
    expect(await service.signInWithGoogle()).toEqual(toAccount(user));
    expect(setCustomParameters).toHaveBeenCalledWith({ prompt: 'select_account' });
    expect(sdk.signInWithPopup).toHaveBeenCalledWith(auth, expect.any(sdk.GoogleAuthProvider));
  });
  it('requests password recovery without exposing an unknown account', async () => {
    const { service, auth, sdk } = fixture();
    await expect(service.resetPassword(' test@example.com ')).resolves.toBeUndefined();
    expect(sdk.sendPasswordResetEmail).toHaveBeenCalledWith(auth, 'test@example.com');
    sdk.sendPasswordResetEmail.mockRejectedValueOnce({ code: 'auth/user-not-found' });
    await expect(service.resetPassword('unknown@example.com')).resolves.toBeUndefined();
  });
  it('sends verification only for a signed-in unverified account and reloads account state', async () => {
    const { service, auth, sdk } = fixture();
    await expect(service.sendVerification()).rejects.toMatchObject({ code: 'auth/no-current-user' });
    auth.currentUser = { ...user };
    await service.sendVerification();
    expect(sdk.sendEmailVerification).toHaveBeenCalledWith(auth.currentUser);
    auth.currentUser.emailVerified = true;
    await service.sendVerification();
    expect(sdk.sendEmailVerification).toHaveBeenCalledOnce();
    expect(await service.refreshAccount()).toMatchObject({ emailVerified: true });
    expect(sdk.reload).toHaveBeenCalledWith(auth.currentUser);
  });
  it('signs out via the SDK', async () => {
    const { service, auth, sdk } = fixture();
    await service.signOut();
    expect(sdk.signOut).toHaveBeenCalledWith(auth);
  });
  it('sanitizes errors and uses a generic message for unknown SDK codes', async () => {
    const { service, sdk } = fixture();
    sdk.signInWithEmailAndPassword.mockRejectedValueOnce({ code: 'auth/invalid-credential', message: 'private detail' });
    await expect(service.signIn('test@example.com', 'secret')).rejects.toMatchObject({ code: 'auth/invalid-credential', message: 'Sign-in failed. Check your credentials or reset your password.' });
    expect(normalizeAuthError({ code: 'toString', message: 'private detail' })).toMatchObject({ code: 'auth/unknown' });
    sdk.setPersistence.mockRejectedValueOnce({ code: 'auth/network-request-failed' });
    await expect(service.signInWithGoogle()).rejects.toMatchObject({ code: 'auth/network-request-failed' });
    expect(sdk.signInWithPopup).not.toHaveBeenCalled();
  });
});
