import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY, loadSession, saveSession } from './storage';

describe('storage', () => {
  it('возвращает null, если сессии нет', () => {
    expect(loadSession()).toBeNull();
  });

  it('сохраняет сессию в localStorage при включённой галочке', () => {
    saveSession('student@example.com', true);

    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(loadSession()).toEqual({
      email: 'student@example.com',
      remember: true,
    });
  });

  it('сохраняет сессию в sessionStorage при выключенной галочке', () => {
    saveSession('student@example.com', false);

    expect(sessionStorage.getItem(STORAGE_KEY)).not.toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(loadSession()).toEqual({
      email: 'student@example.com',
      remember: false,
    });
  });

  it('возвращает null для данных неверной формы', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ foo: 'bar' }));

    expect(loadSession()).toBeNull();
  });

  it('возвращает null для повреждённого JSON', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    localStorage.setItem(STORAGE_KEY, '{не json');

    expect(loadSession()).toBeNull();
    warn.mockRestore();
  });
});
