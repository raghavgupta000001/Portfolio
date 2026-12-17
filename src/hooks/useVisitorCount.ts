import { useEffect, useState } from 'react';

interface VisitorsResponse {
  count?: number;
}

let sessionVisitorPromise: Promise<number | null> | null = null;

function fetchVisitorCountOnce(): Promise<number | null> {
  if (!sessionVisitorPromise) {
    sessionVisitorPromise = fetch('/api/visitors', {
      headers: { accept: 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as VisitorsResponse;
        return typeof data.count === 'number' ? data.count : null;
      })
      .catch(() => null);
  }
  return sessionVisitorPromise;
}

export function useVisitorCount(): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void fetchVisitorCountOnce().then((next) => {
      if (active && next !== null) {
        setCount(next);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return count;
}

