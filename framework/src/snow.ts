export interface Snowflake {
  id: number;
  left: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

let nextId = 0;

export function createSnowflakes(count: number): Snowflake[] {
  return Array.from({ length: count }, () => {
    nextId += 1;

    return {
      id: nextId,
      left: Math.random() * 100,
      size: 8 + Math.random() * 16,
      opacity: 0.4 + Math.random() * 0.5,
      duration: 6 + Math.random() * 8,
      delay: -Math.random() * 10,
    };
  });
}
