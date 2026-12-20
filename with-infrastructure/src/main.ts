import './style.css';
import {
  checkCredentials,
  validateEmail,
  validatePassword,
} from './validation';

/* ---------- Типы и константы ---------- */

type MessageType = 'error' | 'success';

interface StoredSession {
  email: string;
  savedAt: string;
}

interface Session {
  email: string;
  remember: boolean;
}

const STORAGE_KEY = 'auth-form.session';
const FAKE_REQUEST_DELAY_MS = 1200;
const SNOWFLAKE_COUNT = 40;
const BLIZZARD_SNOWFLAKE_COUNT = 80;
const LOGO_CLICKS_FOR_BLIZZARD = 5;

const PROVIDER_NAMES: Record<string, string> = {
  google: 'Google',
  github: 'GitHub',
  vk: 'VK',
};

/* ---------- Элементы страницы ---------- */

function getElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (element === null) {
    throw new Error(`Элемент не найден: ${selector}`);
  }

  return element;
}

const form = getElement<HTMLFormElement>('#login-form');
const emailInput = getElement<HTMLInputElement>('#email');
const passwordInput = getElement<HTMLInputElement>('#password');
const rememberCheckbox = getElement<HTMLInputElement>('#remember');
const submitButton = getElement<HTMLButtonElement>(
  '#login-form button[type="submit"]'
);
const formMessage = getElement<HTMLElement>('#form-message');
const logo = getElement<HTMLElement>('.logo');
const forgotLink = getElement<HTMLAnchorElement>('.link');

/* ---------- Отображение состояний ---------- */

function getField(input: HTMLInputElement): HTMLElement {
  const field = input.closest<HTMLElement>('.field');

  if (field === null) {
    throw new Error(`Для поля #${input.id} не найден контейнер .field`);
  }

  return field;
}

function isInvalid(input: HTMLInputElement): boolean {
  return getField(input).classList.contains('field--error');
}

function setFieldState(
  input: HTMLInputElement,
  errorMessage: string,
  shouldShake = true
): void {
  const field = getField(input);
  const errorElement = getElement<HTMLElement>(`#${input.id}-error`);
  const wasInvalid = field.classList.contains('field--error');

  errorElement.textContent = errorMessage;
  field.classList.toggle('field--valid', errorMessage === '');

  if (errorMessage === '') {
    field.classList.remove('field--error');
    input.removeAttribute('aria-invalid');
    return;
  }

  input.setAttribute('aria-invalid', 'true');

  if (wasInvalid && shouldShake) {
    // Убираем класс и заставляем браузер пересчитать стили,
    // чтобы анимация дрожания проигралась заново
    field.classList.remove('field--error');
    void field.offsetWidth;
  }

  field.classList.add('field--error');
}

function showMessage(text: string, type?: MessageType): void {
  formMessage.textContent = text;
  formMessage.classList.remove('form-message--error', 'form-message--success');

  if (type !== undefined) {
    formMessage.classList.add(`form-message--${type}`);
  }
}

function setLoading(isLoading: boolean): void {
  submitButton.disabled = isLoading;
  submitButton.classList.toggle('button--loading', isLoading);
  submitButton.setAttribute('aria-busy', String(isLoading));
}

/* ---------- Хранение данных ---------- */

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
function saveSession(email: string, remember: boolean): void {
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

function loadSession(): Session | null {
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

function restoreSession(): void {
  const session = loadSession();

  if (session === null) {
    return;
  }

  emailInput.value = session.email;
  rememberCheckbox.checked = session.remember;
  showMessage(`С возвращением, ${session.email}!`, 'success');
}

/* ---------- Обработчики событий ---------- */

function handleSubmit(event: Event): void {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);

  setFieldState(emailInput, emailError);
  setFieldState(passwordInput, passwordError);

  if (emailError || passwordError) {
    showMessage('Исправьте ошибки в форме', 'error');

    const firstInvalidInput = emailError ? emailInput : passwordInput;
    firstInvalidInput.focus();
    return;
  }

  setLoading(true);
  showMessage('Проверяем данные…');

  // Имитация запроса к серверу
  setTimeout(() => {
    setLoading(false);

    if (checkCredentials(email, password)) {
      saveSession(email, rememberCheckbox.checked);
      passwordInput.value = '';
      setFieldState(passwordInput, '');
      showMessage(`Добро пожаловать, ${email}!`, 'success');
      return;
    }

    showMessage('Неверный e-mail или пароль', 'error');
    setFieldState(passwordInput, 'Проверьте введённые данные');
    passwordInput.select();
  }, FAKE_REQUEST_DELAY_MS);
}

form.addEventListener('submit', handleSubmit);

emailInput.addEventListener('blur', () => {
  setFieldState(emailInput, validateEmail(emailInput.value.trim()));
});

passwordInput.addEventListener('blur', () => {
  setFieldState(passwordInput, validatePassword(passwordInput.value));
});

// Пока поле подсвечено ошибкой, проверяем его на каждый символ без дрожания
emailInput.addEventListener('input', () => {
  if (isInvalid(emailInput)) {
    setFieldState(emailInput, validateEmail(emailInput.value.trim()), false);
  }
});

passwordInput.addEventListener('input', () => {
  if (isInvalid(passwordInput)) {
    setFieldState(passwordInput, validatePassword(passwordInput.value), false);
  }
});

document
  .querySelectorAll<HTMLButtonElement>('.social__button')
  .forEach((button) => {
    button.addEventListener('click', () => {
      const provider = button.dataset.provider ?? '';
      const providerName = PROVIDER_NAMES[provider] ?? provider;
      showMessage(`Вход через ${providerName} пока не подключён`);
    });
  });

forgotLink.addEventListener('click', (event) => {
  event.preventDefault();
  showMessage('Восстановление пароля пока не подключено');
});

/* ---------- Снежинки и пасхалка ---------- */

const snowLayer = document.createElement('div');
snowLayer.className = 'snowfall';
snowLayer.setAttribute('aria-hidden', 'true');
document.body.append(snowLayer);

function createSnowflake(): HTMLSpanElement {
  const flake = document.createElement('span');

  flake.className = 'snowflake';
  flake.textContent = '❄';
  flake.style.left = `${Math.random() * 100}vw`;
  flake.style.fontSize = `${8 + Math.random() * 16}px`;
  flake.style.opacity = String(0.4 + Math.random() * 0.5);
  flake.style.animationDuration = `${6 + Math.random() * 8}s`;
  flake.style.animationDelay = `${-Math.random() * 10}s`;

  return flake;
}

function startSnowfall(count: number): void {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    return;
  }

  for (let i = 0; i < count; i += 1) {
    snowLayer.append(createSnowflake());
  }
}

let logoClicks = 0;

logo.addEventListener('click', () => {
  logoClicks += 1;

  if (logoClicks === LOGO_CLICKS_FOR_BLIZZARD) {
    logoClicks = 0;
    startSnowfall(BLIZZARD_SNOWFLAKE_COUNT);
    showMessage('Метель включена! С наступающим Новым годом!', 'success');
  }
});

/* ---------- Старт ---------- */

startSnowfall(SNOWFLAKE_COUNT);
restoreSession();
