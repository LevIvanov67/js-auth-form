import type { CSSProperties } from 'react';
import type { Snowflake } from '../snow';

interface SnowfallProps {
  flakes: Snowflake[];
}

export function Snowfall({ flakes }: SnowfallProps) {
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((flake) => {
        const style: CSSProperties = {
          left: `${flake.left}vw`,
          fontSize: `${flake.size}px`,
          opacity: flake.opacity,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay}s`,
        };

        return (
          <span key={flake.id} className="snowflake" style={style}>
            ❄
          </span>
        );
      })}
    </div>
  );
}
