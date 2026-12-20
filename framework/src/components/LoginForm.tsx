import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuthStore } from '../store/authStore';
import { validateEmail, validatePassword } from '../validation';
import { FormMessage } from './FormMessage';
import { FormOptions } from './FormOptions';
import { TextField } from './TextField';

type FieldName = 'email' | 'password';
type FieldErrors = Record<FieldName, string | null>;
type ShakeState = Record<FieldName, boolean>;

export function LoginForm() {
  const session = useAuthStore((state) => state.session);
  const isLoading = useAuthStore((state) => state.isLoading);
  const showMessage = useAuthStore((state) => state.showMessage);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState(session?.email ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(session?.remember ?? false);
  const [errors, setErrors] = useState<FieldErrors>({
    email: null,
    password: null,
  });
  const [shaking, setShaking] = useState<ShakeState>({
    email: false,
    password: false,
  });

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function setFieldError(name: FieldName, error: string, shake: boolean): void {
    setErrors((current) => ({ ...current, [name]: error }));

    if (shake && error !== '') {
      setShaking((current) => ({ ...current, [name]: true }));
    }
  }

  function stopShaking(name: FieldName): void {
    setShaking((current) => ({ ...current, [name]: false }));
  }

  // Пока поле подсвечено ошибкой, проверяем его на каждый символ без дрожания
  function handleEmailChange(value: string): void {
    setEmail(value);

    if (errors.email) {
      setFieldError('email', validateEmail(value.trim()), false);
    }
  }

  function handlePasswordChange(value: string): void {
    setPassword(value);

    if (errors.password) {
      setFieldError('password', validatePassword(value), false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const emailError = validateEmail(trimmedEmail);
    const passwordError = validatePassword(password);

    setFieldError('email', emailError, true);
    setFieldError('password', passwordError, true);

    if (emailError || passwordError) {
      showMessage('Исправьте ошибки в форме', 'error');

      const firstInvalidInput = emailError ? emailRef : passwordRef;
      firstInvalidInput.current?.focus();
      return;
    }

    const isSuccess = await login(trimmedEmail, password, remember);

    if (isSuccess) {
      setPassword('');
      setFieldError('password', '', false);
      return;
    }

    setFieldError('password', 'Проверьте введённые данные', true);
    passwordRef.current?.select();
  }

  const buttonClassName = isLoading
    ? 'button button--primary button--loading'
    : 'button button--primary';

  return (
    <form id="login-form" noValidate onSubmit={handleSubmit}>
      <TextField
        id="email"
        label="E-mail"
        type="email"
        value={email}
        error={errors.email}
        shaking={shaking.email}
        autoComplete="username"
        placeholder="name@example.com"
        inputRef={emailRef}
        onChange={handleEmailChange}
        onBlur={() => setFieldError('email', validateEmail(email.trim()), true)}
        onShakeEnd={() => stopShaking('email')}
      />

      <TextField
        id="password"
        label="Пароль"
        type="password"
        value={password}
        error={errors.password}
        shaking={shaking.password}
        autoComplete="current-password"
        hint="Не короче 8 символов, с буквой и цифрой"
        inputRef={passwordRef}
        onChange={handlePasswordChange}
        onBlur={() =>
          setFieldError('password', validatePassword(password), true)
        }
        onShakeEnd={() => stopShaking('password')}
      />

      <FormOptions remember={remember} onRememberChange={setRemember} />

      <button
        type="submit"
        className={buttonClassName}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        Войти
      </button>

      <FormMessage />
    </form>
  );
}
