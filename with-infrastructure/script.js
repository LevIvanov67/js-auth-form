'use strict';

/* ---------- Константы и элементы ---------- */

// Учебная "правильная" пара. В реальном проекте проверка идёт на сервере.
const VALID_USER = {
  email: 'student@example.com',
  password: 'Qwerty123',
};

const STORAGE_KEY = 'auth-form.session';
const MIN_PASSWORD_LENGTH = 8;
const FAKE_REQUEST_DELAY_MS = 1200;
const SNOWFLAKE_COUNT = 40;
const BLIZZARD_SNOWFLAKE_COUNT = 80;
const LOGO_CLICKS_FOR_BLIZZARD = 5;

const PROVIDER_NAMES = {
  google: 'Google',
  github: 'GitHub',
  vk: 'VK',
};

const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberCheckbox = document.getElementById('remember');
const submitButton = form.querySelector('button[type="submit"]');
const formMessage = document.getElementById('form-message');
const logo = document.querySelector('.logo');

/* ---------- Валидация ---------- */

function validateEmail(value) {
  if (value === '') {
    return 'Введите e-mail';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(value)) {
    return 'Проверьте адрес, пример: name@example.com';
  }

  return '';
}

function validatePassword(value) {
  if (value === '') {
    return 'Введите пароль';
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Пароль короче ${MIN_PASSWORD_LENGTH} символов`;
  }

  if (!/[A-Za-zА-Яа-яЁё]/.test(value)) {
    return 'Добавьте в пароль хотя бы одну букву';
  }

  if (!/\d/.test(value)) {
    return 'Добавьте в пароль хотя бы одну цифру';
  }

  return '';
}

function checkCredentials(email, password) {
  return email === VALID_USER.email && password === VALID_USER.password;
}

/* ---------- Отображение состояний ---------- */

function isInvalid(input) {
  return input.closest('.field').classList.contains('field--error');
}

function setFieldState(input, errorMessage, shouldShake = true) {
  const field = input.closest('.field');
  const errorElement = document.getElementById(`${input.id}-error`);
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

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.classList.remove('form-message--error', 'form-message--success');

  if (type) {
    formMessage.classList.add(`form-message--${type}`);
  }
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.classList.toggle('button--loading', isLoading);
  submitButton.setAttribute('aria-busy', String(isLoading));
}

/* ---------- Хранение данных ---------- */

// Пароль не сохраняем. В хранилище попадает только e-mail.
function saveSession(email, remember) {
  const data = JSON.stringify({
    email,
    savedAt: new Date().toISOString(),
  });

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

function loadSession() {
  try {
    const persistent = localStorage.getItem(STORAGE_KEY);
    const temporary = sessionStorage.getItem(STORAGE_KEY);
    const raw = persistent ?? temporary;

    if (raw === null) {
      return null;
    }

    const { email } = JSON.parse(raw);

    return {
      email,
      remember: persistent !== null,
    };
  } catch (error) {
    console.warn('Не удалось прочитать сохранённую сессию', error);
    return null;
  }
}

function restoreSession() {
  const session = loadSession();

  if (session === null) {
    return;
  }

  emailInput.value = session.email;
  rememberCheckbox.checked = session.remember;
  showMessage(`С возвращением, ${session.email}!`, 'success');
}

/* ---------- Обработчики событий ---------- */

function handleSubmit(event) {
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

document.querySelectorAll('.social__button').forEach((button) => {
  button.addEventListener('click', () => {
    const providerName = PROVIDER_NAMES[button.dataset.provider];
    showMessage(`Вход через ${providerName} пока не подключён`);
  });
});

/* ---------- Снежинки и пасхалка ---------- */

const snowLayer = document.createElement('div');
snowLayer.className = 'snowfall';
snowLayer.setAttribute('aria-hidden', 'true');
document.body.append(snowLayer);

function createSnowflake() {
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

function startSnowfall(count) {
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
