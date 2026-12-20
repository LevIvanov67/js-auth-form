import { LoginForm } from './LoginForm';
import { SocialButtons } from './SocialButtons';

export function LoginCard() {
  return (
    <section className="card" aria-labelledby="form-title">
      <h1 id="form-title">Вход в аккаунт</h1>
      <p className="card__subtitle">Войдите, чтобы продолжить</p>

      <SocialButtons />

      <p className="divider">
        <span>или по e-mail и паролю</span>
      </p>

      <LoginForm />
    </section>
  );
}
