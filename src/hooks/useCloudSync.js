import { useCallback, useEffect, useRef, useState } from 'react';
import { useStorageScope } from '../services/storage/StorageScope.jsx';
import { createScopedStorage } from '../services/storage/accountScope.js';
import { getIdleVerseCloudState } from '../services/cloud/cloudState.js';
import { applyProfile, mergeGuestProfile, planSync, profileText, readProfile, readSyncMeta, writeSyncMeta, PROFILE_SECTION } from '../services/cloud/profileSync.js';

const idle = { status: 'idle', message: '', review: null };
const interval = 60000;
export default function useCloudSync(account, isOverview, accountOpen) {
  const scope = useStorageScope();
  const uid = account?.uid;
  const verified = account?.emailVerified === true;
  const [enabled, setEnabled] = useState(() => Boolean(uid && readSyncMeta(scope.storage).enabled));
  const [state, setState] = useState(idle);
  const live = useRef(false);
  const restoreAllowed = useRef(false);
  useEffect(() => { restoreAllowed.current = isOverview && accountOpen; return () => { restoreAllowed.current = false; }; }, [isOverview, accountOpen]);
  const busy = useRef(false);
  const reviewRef = useRef(null);
  const generation = useRef(0);
  useEffect(() => { live.current = true; return () => { live.current = false; generation.current++; }; }, []);
  const run = useCallback(async operation => {
    if (!uid || !verified || busy.current || !live.current) return;
    busy.current = true;
    const token = generation.current;
    const active = () => live.current && generation.current === token;
    function publish(status, message, review = null) {
      if (!active()) return;
      reviewRef.current = review;
      setState({ status, message, review });
    }
    publish('working', 'Checking cloud progress…', reviewRef.current);
    try { await operation(active, publish); }
    catch (error) {
      publish('error', error?.code === 'cloud/conflict' ? 'Cloud progress changed during saving. Check again before choosing a version.' : error?.code === 'permission-denied' ? 'Cloud access denied. Check email verification and deployed Firestore rules.' : 'Sync could not finish. Local progress is retained; check your connection and try again.');
    } finally { busy.current = false; }
  }, [uid, verified]);
  const check = useCallback((manual = false) => {
    if (!uid || !verified || !readSyncMeta(scope.storage).enabled || (!manual && reviewRef.current)) return;
    return run(async (active, publish) => {
      await scope.preferences.flush();
      const local = readProfile(scope.storage);
      const text = profileText(local);
      const meta = readSyncMeta(scope.storage);
      // No network requests during unchanged periodic ticks. Manual checks and
      // startup checks fetch the current cloud revision even without local edits.
      if (!manual && meta.baseline?.text === text) { publish('saved', 'Local progress is saved.'); return; }
      const service = await getIdleVerseCloudState();
      if (!active() || !readSyncMeta(scope.storage).enabled) return;
      const remote = await service.read(uid, PROFILE_SECTION);
      if (!active() || !readSyncMeta(scope.storage).enabled) return;
      if (profileText(readProfile(scope.storage)) !== text) { publish('idle', 'Local data changed while checking. Try again.'); return; }
      const action = planSync(local, remote, meta.baseline);
      if (action === 'download' || action === 'conflict') {
        publish('review', action === 'download' ? 'A newer cloud version is available.' : 'This browser and the cloud have different progress. Choose which to keep.', { text, remote });
        return;
      }
      const revision = action === 'equal' ? remote.revision : await service.save(uid, PROFILE_SECTION, local, remote?.revision ?? 0);
      if (!active() || !readSyncMeta(scope.storage).enabled) return;
      writeSyncMeta(scope.storage, { enabled: true, baseline: { revision, text } });
      publish('saved', 'Progress saved to the cloud.');
    });
  }, [scope, uid, verified, run]);
  useEffect(() => {
    if (!uid || !verified || !enabled) return;
    void check(true);
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible' && navigator.onLine !== false) void check(); }, interval);
    return () => window.clearInterval(timer);
  }, [uid, verified, enabled, check]);
  function enable() {
    if (!uid || !verified) return;
    try {
      const meta = readSyncMeta(scope.storage);
      writeSyncMeta(scope.storage, { ...meta, enabled: true });
      setEnabled(true);
    } catch { setState({ status: 'error', message: 'Browser storage is unavailable. Sync was not enabled.', review: null }); }
  }
  function pause({ forget = false } = {}) {
    if (!uid) return;
    const meta = readSyncMeta(scope.storage);
    writeSyncMeta(scope.storage, { enabled: false, baseline: forget ? null : meta.baseline });
    generation.current++;
    reviewRef.current = null;
    setEnabled(false); setState(idle);
  }
  function resolve(choice) {
    const review = reviewRef.current;
    if (!review || !enabled || (choice === 'cloud' && (!restoreAllowed.current || !review.remote))) return;
    return run(async (active, publish) => {
      await scope.preferences.flush();
      if (profileText(readProfile(scope.storage)) !== review.text) { publish('idle', 'Local progress changed. Check again before choosing.'); return; }
      const service = await getIdleVerseCloudState();
      if (!active() || !readSyncMeta(scope.storage).enabled) return;
      const remote = await service.read(uid, PROFILE_SECTION);
      if (!active() || !readSyncMeta(scope.storage).enabled) return;
      if ((remote?.revision ?? 0) !== (review.remote?.revision ?? 0) || (remote && profileText(remote.value) !== profileText(review.remote.value))) {
        publish('idle', 'Cloud progress changed. Check again before choosing.'); return;
      }
      if (profileText(readProfile(scope.storage)) !== review.text) { publish('idle', 'Local progress changed. Check again before choosing.'); return; }
      if (choice === 'local') {
        const revision = await service.save(uid, PROFILE_SECTION, JSON.parse(review.text), remote?.revision ?? 0);
        if (!active() || !readSyncMeta(scope.storage).enabled) return;
        writeSyncMeta(scope.storage, { enabled: true, baseline: { revision, text: review.text } });
        publish('saved', 'This browser’s progress is now saved to the cloud.');
      } else {
        if (!restoreAllowed.current) { publish('idle', 'Return to Overview and reopen the account panel before restoring.'); return; }
        publish('applying', 'Restoring cloud progress…');
        await applyProfile(scope, remote.value, review.text, () => active() && restoreAllowed.current);
        if (!active()) return;
        try { writeSyncMeta(scope.storage, { enabled: true, baseline: { revision: remote.revision, text: profileText(remote.value) } }); }
        finally { window.location.reload(); }
      }
    });
  }
  function copyGuest() {
    if (!restoreAllowed.current || !uid || !verified) return;
    return run(async (active, publish) => {
      await scope.preferences.flush();
      const local = readProfile(scope.storage);
      const next = mergeGuestProfile(local, readProfile(createScopedStorage()));
      if (profileText(next) === profileText(local)) { publish('saved', 'No default fields needed guest data.'); return; }
      publish('applying', 'Copying guest progress…');
      await applyProfile(scope, next, profileText(local), () => active() && restoreAllowed.current);
      if (active()) window.location.reload();
    });
  }
  return { enabled, ...state, available: Boolean(uid && verified), isOverview, enable, pause, check: () => check(true), resolve, copyGuest };
}
