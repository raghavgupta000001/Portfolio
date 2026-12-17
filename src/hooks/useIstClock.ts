import { useEffect, useState } from 'react';

export interface IstClockReading {
  dateLabel: string;
  timeLabel: string;
}

function formatIstNow(): IstClockReading {
  const now = new Date();

  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(now);

  const timeLabel = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  return { dateLabel, timeLabel };
}

export function useIstClock(): IstClockReading {
  const [reading, setReading] = useState<IstClockReading>(() => formatIstNow());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setReading(formatIstNow());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return reading;
}

