import type { Ref } from 'react';

interface TextFieldProps {
  id: string;
  label: string;
  type: 'email' | 'password';
  value: string;
  // null: поле ещё не проверялось, '': поле верное, иначе текст ошибки
  error: string | null;
  shaking: boolean;
  autoComplete: string;
  hint?: string;
  placeholder?: string;
  inputRef?: Ref<HTMLInputElement>;
  onChange: (value: string) => void;
  onBlur: () => void;
  onShakeEnd: () => void;
}

function getFieldClassName(error: string | null, shaking: boolean): string {
  const classNames = ['field'];

  if (error === '') {
    classNames.push('field--valid');
  } else if (error !== null) {
    classNames.push('field--error');
  }

  if (shaking) {
    classNames.push('field--shake');
  }

  return classNames.join(' ');
}

export function TextField({
  id,
  label,
  type,
  value,
  error,
  shaking,
  autoComplete,
  hint,
  placeholder,
  inputRef,
  onChange,
  onBlur,
  onShakeEnd,
}: TextFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = hint === undefined ? errorId : `${hintId} ${errorId}`;

  return (
    <div className={getFieldClassName(error, shaking)}>
      <label htmlFor={id}>{label}</label>
      <input
        ref={inputRef}
        type={type}
        id={id}
        name={id}
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        onAnimationEnd={onShakeEnd}
      />
      {hint !== undefined && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      <p className="field__error" id={errorId}>
        {error ?? ''}
      </p>
    </div>
  );
}
