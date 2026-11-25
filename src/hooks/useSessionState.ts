import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { IdentityStore } from '../features/auth/identityStore';

const accountPrefix = (id: string) => `homelax:cms-filters:v2:${encodeURIComponent(id)}:`;

function clearCmsFilters(prefix: string) {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith(prefix)) sessionStorage.removeItem(key);
  } catch { /* Storage unavailable: nothing was persisted. */ }
}

if (typeof window !== 'undefined') {
  // Older keys have no account ID, so they cannot be restored safely.
  clearCmsFilters('homelax:cms-filter:');
  let accountId = IdentityStore.get()?.id;
  const unsubscribe = IdentityStore.subscribe(identity => {
    const nextAccountId = identity?.id;
    if (accountId && accountId !== nextAccountId) clearCmsFilters(accountPrefix(accountId));
    accountId = nextAccountId;
  });
  if (import.meta.hot) import.meta.hot.dispose(unsubscribe);
}

/**
 * CMS list state for the current account and browser tab. The list is keyed by account ID
 * in CMSLayout, so changing accounts also resets the mounted component's in-memory state.
 */
export function useSessionState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const accountId = IdentityStore.get()?.id;
  const storageKey = accountId ? accountPrefix(accountId) + key : null;
  const [value, setValue] = useState<T>(() => {
    if (!storageKey) return initial;
    try {
      const raw = sessionStorage.getItem(storageKey);
      return raw === null ? initial : JSON.parse(raw) as T;
    } catch { return initial; }
  });
  useEffect(() => {
    if (!storageKey || IdentityStore.get()?.id !== accountId) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Keep in-memory state only. */ }
  }, [accountId, storageKey, value]);
  return [value, setValue];
}
