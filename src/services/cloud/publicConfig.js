// Vite exposes these values to the browser. They are not server credentials.
function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function readFirebaseConfig(env = import.meta.env ?? {}) {
  const config = {
    apiKey: clean(env.VITE_FIREBASE_API_KEY),
    authDomain: clean(env.VITE_FIREBASE_AUTH_DOMAIN),
    projectId: clean(env.VITE_FIREBASE_PROJECT_ID),
    appId: clean(env.VITE_FIREBASE_APP_ID),
  };
  if (!Object.values(config).every(Boolean)) return null;
  if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(config.authDomain)) return null;
  if (!/^[a-z0-9-]+$/.test(config.projectId)) return null;
  const sender = clean(env.VITE_FIREBASE_MESSAGING_SENDER_ID);
  if (sender) config.messagingSenderId = sender;
  return config;
}

// Only an explicit creator page on the payment provider's own domain is allowed.
// No guessed default recipient, third-party widget, or payment processing here.
export function readSupportUrl(env = import.meta.env ?? {}) {
  const raw = clean(env.VITE_BUY_ME_A_COFFEE_URL);
  if (!/^https:\/\/(?:www\.)?buymeacoffee\.com\/[a-zA-Z0-9_-]+\/?$/i.test(raw)) return null;
  const url = new URL(raw);
  return url.href;
}
