import { useAuthStore } from '../store/authStore';

export function FormMessage() {
  const message = useAuthStore((state) => state.message);
  const modifier =
    message?.type === undefined ? '' : ` form-message--${message.type}`;

  return (
    <p
      id="form-message"
      className={`form-message${modifier}`}
      role="status"
      aria-live="polite"
    >
      {message?.text ?? ''}
    </p>
  );
}
