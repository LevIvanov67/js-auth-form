import { describe, expect, it } from 'vitest';
import {
  MIN_PASSWORD_LENGTH,
  VALID_USER,
  checkCredentials,
  validateEmail,
  validatePassword,
} from './validation';

describe('validateEmail', () => {
  it('просит ввести e-mail, если поле пустое', () => {
    expect(validateEmail('')).toBe('Введите e-mail');
  });

  it.each(['abc', 'abc@', '@example.com', 'abc@example', 'a b@example.com'])(
    'отклоняет некорректный адрес "%s"',
    (value) => {
      expect(validateEmail(value)).toBe(
        'Проверьте адрес, пример: name@example.com'
      );
    }
  );

  it.each(['student@example.com', 'a.b-c@mail.ru', 'user+tag@sub.domain.org'])(
    'принимает корректный адрес "%s"',
    (value) => {
      expect(validateEmail(value)).toBe('');
    }
  );
});

describe('validatePassword', () => {
  it('просит ввести пароль, если поле пустое', () => {
    expect(validatePassword('')).toBe('Введите пароль');
  });

  it('отклоняет пароль короче минимальной длины', () => {
    const shortPassword = 'abcdef1';

    expect(shortPassword.length).toBe(MIN_PASSWORD_LENGTH - 1);
    expect(validatePassword(shortPassword)).toBe(
      `Пароль короче ${MIN_PASSWORD_LENGTH} символов`
    );
  });

  it('принимает пароль минимальной длины', () => {
    const boundaryPassword = 'abcdefg1';

    expect(boundaryPassword.length).toBe(MIN_PASSWORD_LENGTH);
    expect(validatePassword(boundaryPassword)).toBe('');
  });

  it('требует хотя бы одну букву', () => {
    expect(validatePassword('12345678')).toBe(
      'Добавьте в пароль хотя бы одну букву'
    );
  });

  it('требует хотя бы одну цифру', () => {
    expect(validatePassword('abcdefgh')).toBe(
      'Добавьте в пароль хотя бы одну цифру'
    );
  });

  it('принимает пароль с буквами, цифрами и нужной длиной', () => {
    expect(validatePassword('Qwerty123')).toBe('');
  });

  it('принимает пароль с кириллическими буквами', () => {
    expect(validatePassword('Пароль123')).toBe('');
  });
});

describe('checkCredentials', () => {
  it('возвращает true для верной пары', () => {
    expect(checkCredentials(VALID_USER.email, VALID_USER.password)).toBe(true);
  });

  it('возвращает false при неверном пароле', () => {
    expect(checkCredentials(VALID_USER.email, 'Wrong1234')).toBe(false);
  });

  it('возвращает false при неверном e-mail', () => {
    expect(checkCredentials('other@example.com', VALID_USER.password)).toBe(
      false
    );
  });

  it('возвращает false для пустых значений', () => {
    expect(checkCredentials('', '')).toBe(false);
  });
});
