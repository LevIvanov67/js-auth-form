import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '../store/authStore';
import { FormMessage } from './FormMessage';
import { SocialButtons } from './SocialButtons';

describe('SocialButtons', () => {
  beforeEach(() => {
    useAuthStore.setState({ session: null, message: null, isLoading: false });
  });

  it('показывает кнопки трёх сервисов', () => {
    render(<SocialButtons />);

    expect(
      screen.getByRole('button', { name: 'Войти через Google' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Войти через GitHub' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Войти через VK' })
    ).toBeInTheDocument();
  });

  it('по клику сообщает, что вход пока не подключён', async () => {
    const user = userEvent.setup();

    render(
      <>
        <SocialButtons />
        <FormMessage />
      </>
    );
    await user.click(
      screen.getByRole('button', { name: 'Войти через GitHub' })
    );

    expect(
      screen.getByText('Вход через GitHub пока не подключён')
    ).toBeInTheDocument();
  });
});
