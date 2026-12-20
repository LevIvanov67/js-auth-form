import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { useAuthStore } from './store/authStore';

function countSnowflakes(): number {
  return document.querySelectorAll('.snowflake').length;
}

describe('App', () => {
  beforeEach(() => {
    useAuthStore.setState({ session: null, message: null, isLoading: false });
  });

  it('собирает страницу: шапка, форма и подвал', () => {
    render(<App />);

    expect(screen.getByText('AuthForm')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Вход в аккаунт' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Учебный проект/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Перейти к форме входа' }));
  });

  it('пять кликов по логотипу включают метель', async () => {
    const user = userEvent.setup();

    render(<App />);

    const before = countSnowflakes();

    for (let i = 0; i < 5; i += 1) {
      await user.click(screen.getByText('AuthForm'));
    }

    expect(countSnowflakes()).toBeGreaterThan(before);
    expect(screen.getByText(/Метель включена/)).toBeInTheDocument();
  });
});
