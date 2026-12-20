import { create } from 'zustand';
import { loadSession, saveSession } from '../storage';
import type { Session } from '../storage';
import { checkCredentials } from '../validation';

export type MessageType = 'error' | 'success';

export interface Message {
  text: string;
  type?: MessageType;
}

export const FAKE_REQUEST_DELAY_MS = 1200;

interface AuthState {
  session: Session | null;
  message: Message | null;
  isLoading: boolean;
  showMessage: (text: string, type?: MessageType) => void;
  login: (
    email: string,
    password: string,
    remember: boolean
  ) => Promise<boolean>;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getInitialState(): Pick<
  AuthState,
  'session' | 'message' | 'isLoading'
> {
  const session = loadSession();

  return {
    session,
    message:
      session === null
        ? null
        : { text: `С возвращением, ${session.email}!`, type: 'success' },
    isLoading: false,
  };
}

export const useAuthStore = create<AuthState>()((set) => ({
  ...getInitialState(),

  showMessage: (text, type) => {
    set({ message: { text, type } });
  },

  login: async (email, password, remember) => {
    set({ isLoading: true, message: { text: 'Проверяем данные…' } });

    // Имитация запроса к серверу
    await wait(FAKE_REQUEST_DELAY_MS);

    if (!checkCredentials(email, password)) {
      set({
        isLoading: false,
        message: { text: 'Неверный e-mail или пароль', type: 'error' },
      });
      return false;
    }

    saveSession(email, remember);
    set({
      isLoading: false,
      session: { email, remember },
      message: { text: `Добро пожаловать, ${email}!`, type: 'success' },
    });
    return true;
  },
}));
