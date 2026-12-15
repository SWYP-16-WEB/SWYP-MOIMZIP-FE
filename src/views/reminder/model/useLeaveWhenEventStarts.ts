'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

// setTimeout은 약 24.8일까지만 기다릴 수 있어, 그보다 먼 행사는 나눠서 기다립니다.
const MAX_TIMEOUT = 2_147_483_647;

// 행사가 시작하면 리마인드를 수정할 수 없으므로 backHref(4-2)로 돌아가 바뀐 상태를 다시 그립니다.
// 조회 시점뿐 아니라 편집 중에 시작 시각을 지나도 돌아갑니다. eventAt이 없으면 기다리지 않습니다.
export const useLeaveWhenEventStarts = (eventAt: string | undefined, backHref: string) => {
  const router = useRouter();

  useEffect(() => {
    if (eventAt === undefined) return;
    let timer: number;
    const checkEventStart = () => {
      const remaining = Date.parse(eventAt) - Date.now();
      if (remaining <= 0) {
        router.replace(backHref);
        router.refresh();
      } else if (Number.isFinite(remaining)) {
        timer = window.setTimeout(checkEventStart, Math.min(remaining, MAX_TIMEOUT));
      }
    };
    checkEventStart();
    return () => window.clearTimeout(timer);
  }, [eventAt, backHref, router]);
};
