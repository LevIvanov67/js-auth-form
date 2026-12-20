import { useAuthStore } from '../store/authStore';

interface FormOptionsProps {
  remember: boolean;
  onRememberChange: (value: boolean) => void;
}

export function FormOptions({ remember, onRememberChange }: FormOptionsProps) {
  const showMessage = useAuthStore((state) => state.showMessage);

  return (
    <div className="form-row">
      <div className="checkbox">
        <input
          type="checkbox"
          id="remember"
          name="remember"
          checked={remember}
          onChange={(event) => onRememberChange(event.target.checked)}
        />
        <label htmlFor="remember">Сохранять сессию</label>
      </div>
      <a
        className="link"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          showMessage('Восстановление пароля пока не подключено');
        }}
      >
        Забыли пароль?
      </a>
    </div>
  );
}
