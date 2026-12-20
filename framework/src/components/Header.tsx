interface HeaderProps {
  onLogoClick: () => void;
}

export function Header({ onLogoClick }: HeaderProps) {
  return (
    <header className="site-header">
      <p className="logo" onClick={onLogoClick}>
        AuthForm
      </p>
    </header>
  );
}
