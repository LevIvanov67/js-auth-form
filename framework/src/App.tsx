import { useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LoginCard } from './components/LoginCard';
import { SkipLink } from './components/SkipLink';
import { Snowfall } from './components/Snowfall';
import { createSnowflakes } from './snow';
import { useAuthStore } from './store/authStore';

const SNOWFLAKE_COUNT = 40;
const BLIZZARD_SNOWFLAKE_COUNT = 80;
const LOGO_CLICKS_FOR_BLIZZARD = 5;

const initialSnowflakes = createSnowflakes(SNOWFLAKE_COUNT);

export function App() {
  const showMessage = useAuthStore((state) => state.showMessage);
  const [snowflakes, setSnowflakes] = useState(initialSnowflakes);
  const [logoClicks, setLogoClicks] = useState(0);

  function handleLogoClick(): void {
    const clicks = logoClicks + 1;

    if (clicks < LOGO_CLICKS_FOR_BLIZZARD) {
      setLogoClicks(clicks);
      return;
    }

    const blizzard = createSnowflakes(BLIZZARD_SNOWFLAKE_COUNT);

    setLogoClicks(0);
    setSnowflakes((current) => [...current, ...blizzard]);
    showMessage('Метель включена! С наступающим Новым годом!', 'success');
  }

  return (
    <>
      <Snowfall flakes={snowflakes} />
      <SkipLink />
      <Header onLogoClick={handleLogoClick} />
      <main id="main" className="page">
        <LoginCard />
      </main>
      <Footer />
    </>
  );
}
