// Run only against a local demo project, never production.
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, getDocs, collection, serverTimestamp } from 'firebase/firestore';
const env = await initializeTestEnvironment({ projectId: 'demo-idleverse', firestore: {
  host: '127.0.0.1', port: 8080, rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8'),
} });
const alice = env.authenticatedContext('alice', { email_verified: true }).firestore();
const bob = env.authenticatedContext('bob', { email_verified: true }).firestore();
const unverified = env.authenticatedContext('alice', { email_verified: false }).firestore();
const guest = env.unauthenticatedContext().firestore();
const ref = (db, uid = 'alice', section = 'preferences') => doc(db, 'users', uid, 'state', section);
const data = (revision = 1) => ({ schemaVersion: 1, revision, updatedAt: serverTimestamp(), payload: '{}' });
try {
  await env.clearFirestore();
  await assertSucceeds(setDoc(ref(alice), data()));
  await assertSucceeds(getDoc(ref(alice)));
  await assertFails(getDoc(ref(bob)));
  await assertFails(getDoc(ref(guest)));
  await assertFails(getDoc(ref(unverified)));
  await assertFails(setDoc(ref(bob), data(2)));
  await assertFails(setDoc(ref(guest), data(2)));
  await assertFails(setDoc(ref(unverified), data(2)));
  await assertFails(setDoc(ref(alice), data(1)));
  await assertFails(setDoc(ref(alice), data(3)));
  await assertFails(setDoc(ref(alice), { ...data(2), extra: true }));
  await assertFails(setDoc(ref(alice), { ...data(2), schemaVersion: 2 }));
  await assertFails(setDoc(ref(alice), { ...data(2), payload: {} }));
  await assertFails(setDoc(ref(alice), { ...data(2), payload: 'x'.repeat(200001) }));
  await assertFails(setDoc(ref(alice), { ...data(2), updatedAt: new Date(0) }));
  await assertSucceeds(setDoc(ref(alice), data(2)));
  await assertFails(setDoc(ref(alice, 'alice', 'unknown'), data()));
  await assertFails(setDoc(ref(alice, 'alice', 'gameProgress'), data(2)));
  await assertSucceeds(setDoc(ref(alice, 'alice', 'gameProgress'), data()));
  await assertFails(getDocs(collection(alice, 'users', 'alice', 'state')));
  await assertFails(deleteDoc(ref(alice)));
  await assertFails(setDoc(doc(alice, 'users', 'alice'), { name: 'Alice' }));
  console.log('22 Firestore emulator rule assertions passed.');
} finally { await env.cleanup(); }
