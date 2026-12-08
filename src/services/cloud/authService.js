import { getIdleVerseFirebaseApp } from './firebaseClient.js';
import { readFirebaseConfig } from './publicConfig.js';

const messages = {
  'auth/not-configured': 'Cloud accounts are not configured on this installation.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/missing-password': 'Enter your password.',
  'auth/weak-password': 'Choose a stronger password (at least six characters).',
  'auth/password-does-not-meet-requirements': 'Your password does not meet the configured security requirements.',
  'auth/invalid-credential': 'Sign-in failed. Check your credentials or reset your password.',
  'auth/wrong-password': 'Sign-in failed. Check your credentials or reset your password.',
  'auth/user-not-found': 'Sign-in failed. Check your credentials or reset your password.',
  'auth/email-already-in-use': 'Unable to create an account. Try signing in or resetting your password.',
  'auth/user-disabled': 'This account cannot sign in. Contact support if you need help.',
  'auth/network-request-failed': 'Could not connect. Check your internet connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/popup-closed-by-user': 'Google sign-in was canceled.',
  'auth/cancelled-popup-request': 'Google sign-in was canceled.',
  'auth/popup-blocked': 'Allow popups for IdleVerse and try Google sign-in again.',
  'auth/unauthorized-domain': 'This website is not authorized for Firebase sign-in. Contact support.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled. Contact support.',
  'auth/account-exists-with-different-credential': 'Try the sign-in method you originally used for this account.',
  'auth/no-current-user': 'Sign in before performing this action.',
  'auth/invalid-api-key': 'Cloud account configuration is invalid. Contact support.',
  'auth/invalid-display-name': 'Enter a display name between 2 and 40 characters without control characters.',
  'auth/account-changed': 'Your account changed. Reopen your profile and try again.',
  'auth/already-signed-in': 'Sign out before signing in to another account.',
};

export class IdleVerseAuthError extends Error {
  constructor(code) {
    super(Object.hasOwn(messages, code) ? messages[code] : 'Unable to complete the account request. Please try again.');
    this.name = 'IdleVerseAuthError';
    // Never forward arbitrary SDK error payloads or credential data to the UI.
    this.code = Object.hasOwn(messages, code) ? code : 'auth/unknown';
  }
}

export function normalizeAuthError(error) {
  return error instanceof IdleVerseAuthError ? error : new IdleVerseAuthError(error?.code);
}

export function toAccount(user) {
  if (!user) return null;
  return Object.freeze({
    uid: user.uid,
    email: user.email ?? null,
    displayName: user.displayName ?? null,
    photoURL: user.photoURL ?? null,
    emailVerified: user.emailVerified === true,
    providers: Object.freeze([...new Set((user.providerData ?? []).map(item => item.providerId).filter(Boolean))]),
  });
}

function emailAddress(value) {
  const email = typeof value === 'string' ? value.trim() : '';
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new IdleVerseAuthError('auth/invalid-email');
  return email;
}

export function validateDisplayName(value) {
  const name = typeof value === 'string' ? value.trim().normalize('NFC') : '';
  if ([...name].length < 2 || [...name].length > 40 || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name)) throw new IdleVerseAuthError('auth/invalid-display-name');
  return name;
}

function checkPassword(value, registration = false) {
  if (typeof value !== 'string' || !value.length) throw new IdleVerseAuthError('auth/missing-password');
  if (registration && value.length < 6) throw new IdleVerseAuthError('auth/weak-password');
  return value; // Password whitespace is significant. Do not trim or store it.
}

// SDK injection permits deterministic offline tests; production uses the named Firebase app.
export function createAuthService(auth, sdk) {
  async function run(operation) {
    try { return await operation(); }
    catch (error) { throw normalizeAuthError(error); }
  }

  async function prepareSignIn(remember) {
    // Wait for Firebase to restore a possible previous sign-in before changing persistence.
    await auth.authStateReady();
    if (auth.currentUser) throw new IdleVerseAuthError('auth/already-signed-in');
    await sdk.setPersistence(auth, remember === true ? sdk.browserLocalPersistence : sdk.browserSessionPersistence);
  }

  function requireUser() {
    if (!auth.currentUser) throw new IdleVerseAuthError('auth/no-current-user');
    return auth.currentUser;
  }

  return Object.freeze({
    subscribe(onAccount, onError = () => {}) {
      return sdk.onAuthStateChanged(auth, user => onAccount(toAccount(user)), error => onError(normalizeAuthError(error)));
    },
    async signIn(email, password, { remember = false } = {}) {
      return run(async () => {
        const address = emailAddress(email);
        const secret = checkPassword(password);
        await prepareSignIn(remember);
        return toAccount((await sdk.signInWithEmailAndPassword(auth, address, secret)).user);
      });
    },
    async register(email, password, { remember = false } = {}) {
      return run(async () => {
        const address = emailAddress(email);
        const secret = checkPassword(password, true);
        await prepareSignIn(remember);
        return toAccount((await sdk.createUserWithEmailAndPassword(auth, address, secret)).user);
      });
    },
    async signInWithGoogle({ remember = false } = {}) {
      return run(async () => {
        await prepareSignIn(remember);
        const provider = new sdk.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        return toAccount((await sdk.signInWithPopup(auth, provider)).user);
      });
    },
    async resetPassword(email) {
      return run(async () => {
        const address = emailAddress(email);
        try { await sdk.sendPasswordResetEmail(auth, address); }
        catch (error) {
          // Same success outcome for an unknown address; do not reveal account existence.
          if (error?.code !== 'auth/user-not-found') throw error;
        }
      });
    },
    async sendVerification() {
      return run(async () => {
        const user = requireUser();
        if (!user.emailVerified) await sdk.sendEmailVerification(user);
      });
    },
    async refreshAccount() {
      return run(async () => {
        await auth.authStateReady();
        const user = requireUser();
        await sdk.reload(user);
        if (auth.currentUser?.uid !== user.uid) throw new IdleVerseAuthError('auth/account-changed');
        // Firestore rules use the token claim, not only the refreshed User object.
        if (auth.currentUser.emailVerified === true) await sdk.getIdToken(auth.currentUser, true);
        if (auth.currentUser?.uid !== user.uid) throw new IdleVerseAuthError('auth/account-changed');
        return toAccount(auth.currentUser);
      });
    },
    async changeDisplayName(uid, value) {
      return run(async () => {
        const displayName = validateDisplayName(value);
        await auth.authStateReady();
        const user = requireUser();
        if (user.uid !== uid) throw new IdleVerseAuthError('auth/account-changed');
        await sdk.updateProfile(user, { displayName });
        if (auth.currentUser?.uid !== uid) throw new IdleVerseAuthError('auth/account-changed');
        return toAccount(auth.currentUser);
      });
    },
    async requestAccountPasswordReset(uid) {
      return run(async () => {
        await auth.authStateReady();
        const user = requireUser();
        if (user.uid !== uid) throw new IdleVerseAuthError('auth/account-changed');
        if (!user.providerData?.some(provider => provider.providerId === 'password')) throw new IdleVerseAuthError('auth/operation-not-allowed');
        await sdk.sendPasswordResetEmail(auth, emailAddress(user.email));
        if (auth.currentUser?.uid !== uid) throw new IdleVerseAuthError('auth/account-changed');
      });
    },
    async signOut() {
      return run(async () => {
        await auth.authStateReady();
        await sdk.signOut(auth);
      });
    },
  });
}

// Explicit lazy entry point. Importing this module alone never initializes Firebase.
export async function getIdleVerseAuthService(config = readFirebaseConfig()) {
  if (!config) throw new IdleVerseAuthError('auth/not-configured');
  try {
    const app = await getIdleVerseFirebaseApp(config);
    const sdk = await import('firebase/auth');
    return createAuthService(sdk.getAuth(app), sdk);
  } catch (error) {
    throw normalizeAuthError(error);
  }
}
