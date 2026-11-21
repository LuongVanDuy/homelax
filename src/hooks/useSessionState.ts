import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { bindIdentityQueryCache } from '../features/auth/identityStore';

const PREFIX = 'homelax:cms-filter:';

function clearCmsFilters() {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith(PREFIX)) sessionStorage.removeItem(key);
  } catch { /* Storage unavailable: nothing was persisted. */ }
}

// A different account (or logout) must not inherit the previous account's list filters.
if (typeof window !== 'undefined') bindIdentityQueryCache({ clear: clearCmsFilters });

/**
 * useState that survives leaving and returning to a CMS list within the same browser tab
 * (Feedback 3: building / room search was reset after switching screens). Values live in
 * sessionStorage only, are cleared when the signed-in account changes, and fall back to
 * plain in-memory state when storage is blocked.
 */
export function useSessionState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const storageKey = PREFIX + key;
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = sessionStorage.getItem(storageKey);
      return raw === null ? initial : JSON.parse(raw) as T;
    } catch { return initial; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Keep in-memory state only. */ }
  }, [storageKey, value]);
  return [value, setValue];
}
