import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY } from '../storage';
import { VALID_USER } from '../validation';
import { FAKE_REQUEST_DELAY_MS, useAuthStore } from './authStore';

describe('authStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useAuthStore.setState({ session: null, message: null, isLoading: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('showMessage записывает текст и тип сообщения', () => {
    useAuthStore.getState().showMessage('Привет', 'success');

    expect(useAuthStore.getState().message).toEqual({
      text: 'Привет',
      type: 'success',
    });
  });

  it('при верных данных сохраняет сессию и показывает приветствие', async () => {
    const promise = useAuthStore
      .getState()
      .login(VALID_USER.email, VALID_USER.password, true);

    expect(useAuthStore.getState().isLoading).toBe(true);

    await vi.advanceTimersByTimeAsync(FAKE_REQUEST_DELAY_MS);

    await expect(promise).resolves.toBe(true);

    const state = useAuthStore.getState();

    expect(state.isLoading).toBe(false);
    expect(state.session).toEqual({ email: VALID_USER.email, remember: true });
    expect(state.message?.type).toBe('success');
  });

  it('никогда не записывает пароль в хранилище', async () => {
    const promise = useAuthStore
      .getState()
      .login(VALID_USER.email, VALID_USER.password, true);

    await vi.advanceTimersByTimeAsync(FAKE_REQUEST_DELAY_MS);
    await promise;

    const stored = localStorage.getItem(STORAGE_KEY) ?? '';

    expect(stored).toContain(VALID_USER.email);
    expect(stored).not.toContain(VALID_USER.password);
  });

  it('без галочки кладёт сессию в sessionStorage', async () => {
    const promise = useAuthStore
      .getState()
      .login(VALID_USER.email, VALID_USER.password, false);

    await vi.advanceTimersByTimeAsync(FAKE_REQUEST_DELAY_MS);
    await promise;

    expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('при неверных данных возвращает false и ничего не сохраняет', async () => {
    const promise = useAuthStore
      .getState()
      .login(VALID_USER.email, 'Wrong1234', true);

    await vi.advanceTimersByTimeAsync(FAKE_REQUEST_DELAY_MS);

    await expect(promise).resolves.toBe(false);

    const state = useAuthStore.getState();

    expect(state.isLoading).toBe(false);
    expect(state.session).toBeNull();
    expect(state.message).toEqual({
      text: 'Неверный e-mail или пароль',
      type: 'error',
    });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
