'use client';

import { useEffect, useState } from 'react';

// 분 경계마다 갱신하므로 자정도 다음 분 갱신을 기다리지 않습니다.
export const getMinuteClockDelay = (now: Date) => 60000 - (now.getTime() % 60000);

export const useMinuteClock = () => {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timeout: number;
    const updateClock = () => {
      window.clearTimeout(timeout);
      const current = new Date();
      setNow(current);
      timeout = window.setTimeout(updateClock, getMinuteClockDelay(current));
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') updateClock();
    };
    updateClock();
    window.addEventListener('focus', updateClock);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('focus', updateClock);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const refreshNow = () => {
    const current = new Date();
    setNow(current);
    return current;
  };

  return { now, refreshNow };
};
