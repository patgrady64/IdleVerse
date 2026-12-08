import { getIdleVerseFirebaseApp } from './firebaseClient.js';
import { readFirebaseConfig } from './publicConfig.js';

export const CLOUD_SCHEMA_VERSION = 1;
export const CLOUD_MAX_BYTES = 200000;
export const CLOUD_SECTIONS = Object.freeze([
  'preferences', 'worldActivity', 'activitySessions', 'activityStatistics',
  'recommendations', 'websiteCollections', 'gameProgress', 'mysteryProgress', 'localProfile',
]);
const MAX_REVISION = 2147483647;
const reserved = new Set(['__proto__', 'constructor', 'prototype']);

export class CloudStateError extends Error {
  constructor(code, message) { super(message); this.name = 'CloudStateError'; this.code = code; }
}
function invalid(message = 'Invalid cloud state data.') {
  return new CloudStateError('cloud/invalid-data', message);
}
function checkSection(section) {
  if (!CLOUD_SECTIONS.includes(section)) throw invalid('Unknown cloud state section.');
}
function plain(value) {
  return value !== null && typeof value === 'object' &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value));
}
function validateJson(value, depth = 0, ancestors = new Set()) {
  if (depth > 32) throw invalid('Cloud data is nested too deeply.');
  if (value === null || typeof value === 'boolean' || typeof value === 'string' || Number.isFinite(value)) return;
  if ((!plain(value) && !Array.isArray(value)) || ancestors.has(value)) throw invalid();
  ancestors.add(value);
  if (Array.isArray(value)) {
    for (const child of value) validateJson(child, depth + 1, ancestors);
  } else {
    for (const key of Object.keys(value)) {
      if (reserved.has(key)) throw invalid('Reserved object key.');
      validateJson(value[key], depth + 1, ancestors);
    }
  }
  ancestors.delete(value);
}
export function encodeCloudPayload(value) {
  if (!plain(value)) throw invalid('Cloud state must be a JSON object.');
  validateJson(value);
  const json = JSON.stringify(value);
  if (new TextEncoder().encode(json).length > CLOUD_MAX_BYTES) throw invalid('Cloud section exceeds 200,000 UTF-8 bytes.');
  return json;
}
function revisionValid(value, min = 1) {
  return Number.isInteger(value) && value >= min && value <= MAX_REVISION;
}
export function decodeCloudRecord(record) {
  if (!plain(record) || Object.keys(record).length !== 4 || !['schemaVersion', 'revision', 'updatedAt', 'payload'].every(key => Object.hasOwn(record, key))
      || record.schemaVersion !== CLOUD_SCHEMA_VERSION || !revisionValid(record.revision)
      || typeof record.payload !== 'string' || typeof record.updatedAt?.toMillis !== 'function') throw invalid('Unsupported cloud record.');
  if (new TextEncoder().encode(record.payload).length > CLOUD_MAX_BYTES) throw invalid('Cloud section exceeds 200,000 UTF-8 bytes.');
  let value;
  try { value = JSON.parse(record.payload); } catch { throw invalid('Corrupt cloud payload.'); }
  encodeCloudPayload(value);
  const updatedAt = record.updatedAt.toMillis();
  if (!Number.isFinite(updatedAt)) throw invalid('Invalid cloud timestamp.');
  return { revision: record.revision, updatedAt, value };
}

// Explicit owner ID is required to prevent a delayed caller from accidentally saving
// an old account's data after the active account changes. Never auto-sync here.
export function createCloudStateService(auth, db, sdk) {
  function assertOwner(uid) {
    if (typeof uid !== 'string' || !uid || uid.includes('/') || auth.currentUser?.uid !== uid) {
      throw new CloudStateError('cloud/account-changed', 'Sign in to the intended account before accessing cloud data.');
    }
    if (auth.currentUser.emailVerified !== true) throw new CloudStateError('cloud/unverified', 'Verify your email before using cloud saves.');
  }
  async function ready(uid, section) {
    checkSection(section);
    await auth.authStateReady();
    assertOwner(uid);
    return sdk.doc(db, 'users', uid, 'state', section);
  }
  return Object.freeze({
    async read(uid, section) {
      const ref = await ready(uid, section);
      assertOwner(uid);
      const snapshot = await sdk.getDocFromServer(ref);
      assertOwner(uid);
      return snapshot.exists() ? decodeCloudRecord(snapshot.data()) : null;
    },
    async save(uid, section, value, expectedRevision) {
      if (!revisionValid(expectedRevision, 0) || expectedRevision === MAX_REVISION) throw invalid('A valid expected revision is required.');
      const payload = encodeCloudPayload(value);
      const ref = await ready(uid, section);
      assertOwner(uid);
      const revision = await sdk.runTransaction(db, async transaction => {
        assertOwner(uid);
        const snapshot = await transaction.get(ref);
        assertOwner(uid);
        const existing = snapshot.exists() ? decodeCloudRecord(snapshot.data()).revision : 0;
        if (existing !== expectedRevision) throw new CloudStateError('cloud/conflict', 'Cloud data changed. Reload it before saving again.');
        const next = existing + 1;
        transaction.set(ref, { schemaVersion: CLOUD_SCHEMA_VERSION, revision: next, updatedAt: sdk.serverTimestamp(), payload });
        return next;
      });
      // An in-flight write may already have committed to the original account;
      // do not let its result update a newly signed-in account's local state.
      assertOwner(uid);
      return revision;
    },
  });
}

export async function getIdleVerseCloudState(config = readFirebaseConfig()) {
  if (!config) throw new CloudStateError('cloud/not-configured', 'Cloud storage is not configured.');
  const app = await getIdleVerseFirebaseApp(config);
  const [authSdk, sdk] = await Promise.all([import('firebase/auth'), import('firebase/firestore')]);
  return createCloudStateService(authSdk.getAuth(app), sdk.getFirestore(app), sdk);
}
