import { useEffect, useState } from 'react';
import { getIdleVerseAuthService, normalizeAuthError } from '../services/cloud/authService.js';
import { readFirebaseConfig } from '../services/cloud/publicConfig.js';

export default function useIdleVerseAccount() {
  const [configured] = useState(() => Boolean(readFirebaseConfig()));
  const [state, setState] = useState(() => ({ status: configured ? 'loading' : 'unconfigured', account: null, service: null, error: '' }));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!configured) return;
    let active = true;
    let unsubscribe;
    const fail = error => {
      if (active) setState({ status: 'error', account: null, service: null, error: normalizeAuthError(error).message });
    };
    getIdleVerseAuthService().then(service => {
      if (!active) return;
      unsubscribe = service.subscribe(account => {
        if (active) setState({ status: 'ready', service, account, error: '' });
      }, fail);
    }).catch(fail);
    return () => { active = false; unsubscribe?.(); };
  }, [configured, attempt]);
  return {
    ...state,
    retry() {
      setState({ status: 'loading', account: null, service: null, error: '' });
      setAttempt(value => value + 1);
    },
    refresh(account) {
      setState(previous => previous.status === 'ready' && previous.account?.uid === account?.uid ? { ...previous, account } : previous);
    },
  };
}
