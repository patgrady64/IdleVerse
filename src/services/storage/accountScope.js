// Guest keys are unchanged. A namespace includes the Firebase project and UID,
// never an email address. No implicit copying between identities.
export function accountStorageId(projectId, uid) {
  if (typeof projectId !== 'string' || !projectId || typeof uid !== 'string' || !uid) throw new TypeError('Account storage requires a project and user ID');
  return `${encodeURIComponent(projectId)}:${encodeURIComponent(uid)}`;
}

export function createScopedStorage(accountId = null, getStorage = () => globalThis.localStorage) {
  const prefix = accountId === null ? '' : `idleverse:account:${accountId}:`;
  function physicalKey(key) {
    if (typeof key !== 'string' || !key.startsWith('idleverse:') || key.startsWith('idleverse:account:')) throw new TypeError('Expected an IdleVerse logical storage key');
    return prefix + key;
  }
  return Object.freeze({
    getItem: key => getStorage().getItem(physicalKey(key)),
    setItem: (key, value) => getStorage().setItem(physicalKey(key), value),
    removeItem: key => getStorage().removeItem(physicalKey(key)),
  });
}

export function accountDatabaseName(base, accountId = null) {
  return accountId === null ? base : `${base}:account:${accountId}`;
}
