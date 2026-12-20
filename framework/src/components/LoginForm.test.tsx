import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../storage';
import { useAuthStore } from '../store/authStore';
import { VALID_USER } from '../validation';
import { LoginForm } from './LoginForm';

const LOGIN_TIMEOUT_MS = 3000;

describe('LoginForm', () => {
  beforeEach(() => {
    useAuthStore.setState({ session: null, message: null, isLoading: false });
  });

  it('показывает поля, чекбокс и кнопку входа', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
    expect(screen.getByLabelText('Сохранять сессию')).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Войти' })).toBeEnabled();
  });

  it('при пустой отправке показывает ошибки и фокусирует e-mail', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(screen.getByText('Введите e-mail')).toBeInTheDocument();
    expect(screen.getByText('Введите пароль')).toBeInTheDocument();
    expect(screen.getByText('Исправьте ошибки в форме')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
    expect(screen.getByLabelText('E-mail')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });

  it('проверяет пароль при уходе из поля', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(screen.getByLabelText('Пароль'), 'abc1');
    await user.tab();

    expect(screen.getByText('Пароль короче 8 символов')).toBeInTheDocument();
  });

  it('убирает ошибку, когда пользователь исправил значение', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.click(screen.getByRole('button', { name: 'Войти' }));
    await user.type(screen.getByLabelText('E-mail'), 'student@example.com');

    expect(screen.queryByText('Введите e-mail')).not.toBeInTheDocument();
  });

  it('при неверном пароле показывает сообщение об ошибке', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(screen.getByLabelText('E-mail'), VALID_USER.email);
    await user.type(screen.getByLabelText('Пароль'), 'Wrong1234');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(
      await screen.findByText(
        'Неверный e-mail или пароль',
        {},
        { timeout: LOGIN_TIMEOUT_MS }
      )
    ).toBeInTheDocument();
  });

  it('при верных данных приветствует и сохраняет только e-mail', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.type(screen.getByLabelText('E-mail'), VALID_USER.email);
    await user.type(screen.getByLabelText('Пароль'), VALID_USER.password);
    await user.click(screen.getByLabelText('Сохранять сессию'));
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(
      await screen.findByText(
        `Добро пожаловать, ${VALID_USER.email}!`,
        {},
        { timeout: LOGIN_TIMEOUT_MS }
      )
    ).toBeInTheDocument();

    const stored = localStorage.getItem(STORAGE_KEY) ?? '';

    expect(stored).toContain(VALID_USER.email);
    expect(stored).not.toContain(VALID_USER.password);
    expect(screen.getByLabelText('Пароль')).toHaveValue('');
  });

  it('подставляет e-mail и галочку из сохранённой сессии', () => {
    useAuthStore.setState({
      session: { email: VALID_USER.email, remember: true },
    });

    render(<LoginForm />);

    expect(screen.getByLabelText('E-mail')).toHaveValue(VALID_USER.email);
    expect(screen.getByLabelText('Сохранять сессию')).toBeChecked();
  });

  it('ссылка «Забыли пароль?» показывает сообщение', async () => {
    const user = userEvent.setup();

    render(<LoginForm />);
    await user.click(screen.getByRole('link', { name: 'Забыли пароль?' }));

    expect(
      screen.getByText('Восстановление пароля пока не подключено')
    ).toBeInTheDocument();
  });
});
