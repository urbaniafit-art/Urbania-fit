import { useEffect, useState } from 'react';

/** Re-renderiza cada `intervalMs` mientras `active` es true. Usado para el countdown de descanso. */
export function useNow(active: boolean, intervalMs = 250): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs]);

  return now;
}
