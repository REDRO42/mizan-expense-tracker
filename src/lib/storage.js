import { appStateSchema } from './validation';

export const STORAGE_KEY = 'mizan:v1';

function getStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadState() {
  const storage = getStorage();

  if (!storage) {
    return { state: null, status: 'unavailable' };
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);

    if (!raw) {
      return { state: null, status: 'empty' };
    }

    let parsed;

    try {
      parsed = JSON.parse(raw);
    } catch {
      return { state: null, status: 'invalid', reason: 'json' };
    }

    const result = appStateSchema.safeParse(parsed);

    if (!result.success) {
      return {
        state: null,
        status: 'invalid',
        reason: 'schema',
        issues: result.error.issues,
      };
    }

    return { state: result.data, status: 'ok' };
  } catch {
    return { state: null, status: 'error' };
  }
}

export function saveState(state) {
  const storage = getStorage();

  if (!storage) return false;

  try {
    const result = appStateSchema.safeParse(state);
    if (!result.success) return false;

    storage.setItem(STORAGE_KEY, JSON.stringify(result.data));
    return true;
  } catch {
    return false;
  }
}

export function clearState() {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
