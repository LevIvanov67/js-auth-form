export interface Session {
  email: string;
  remember: boolean;
}

interface StoredSession {
  email: string;
  savedAt: string;
}

export const STORAGE_KEY = 'auth-form.session';

function isStoredSession(value: unknown): value is StoredSession {
  return (
    typeof value === 'object' &&
    value !== null &&
    'email' in value &&
    typeof value.email === 'string' &&
    'savedAt' in value &&
    typeof value.savedAt === 'string'
  );
}

// Пароль не сохраняем. В хранилище попадает только e-mail.
export function saveSession(email: string, remember: boolean): void {
  const session: StoredSession = {
    email,
    savedAt: new Date().toISOString(),
  };
  const data = JSON.stringify(session);

  try {
    if (remember) {
      localStorage.setItem(STORAGE_KEY, data);
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, data);
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.warn('Хранилище недоступно', error);
  }
}

export function loadSession(): Session | null {
  try {
    const persistent = localStorage.getItem(STORAGE_KEY);
    const temporary = sessionStorage.getItem(STORAGE_KEY);
    const raw = persistent ?? temporary;

    if (raw === null) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);

    if (!isStoredSession(parsed)) {
      return null;
    }

    return {
      email: parsed.email,
      remember: persistent !== null,
    };
  } catch (error) {
    console.warn('Не удалось прочитать сохранённую сессию', error);
    return null;
  }
}
