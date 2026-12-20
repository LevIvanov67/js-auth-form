export const MIN_PASSWORD_LENGTH = 8;

// Учебная "правильная" пара. В реальном проекте проверка идёт на сервере.
export const VALID_USER = {
  email: 'student@example.com',
  password: 'Qwerty123',
} as const;

export function validateEmail(value: string): string {
  if (value === '') {
    return 'Введите e-mail';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(value)) {
    return 'Проверьте адрес, пример: name@example.com';
  }

  return '';
}

export function validatePassword(value: string): string {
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

export function checkCredentials(email: string, password: string): boolean {
  return email === VALID_USER.email && password === VALID_USER.password;
}
