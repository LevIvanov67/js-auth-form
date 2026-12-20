import { useAuthStore } from '../store/authStore';

const PROVIDERS = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
  { id: 'vk', name: 'VK' },
] as const;

export function SocialButtons() {
  const showMessage = useAuthStore((state) => state.showMessage);

  return (
    <div
      className="social"
      role="group"
      aria-label="Вход через социальные сети"
    >
      {PROVIDERS.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          className="social__button"
          data-provider={id}
          onClick={() => showMessage(`Вход через ${name} пока не подключён`)}
        >
          Войти через {name}
        </button>
      ))}
    </div>
  );
}
