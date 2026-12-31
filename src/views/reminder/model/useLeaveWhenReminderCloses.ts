'use client';

import { useEffect } from 'react';

// setTimeout은 약 24.8일까지만 기다릴 수 있어, 그보다 먼 마감은 나눠서 기다립니다.
const MAX_TIMEOUT = 2_147_483_647;

// 설정할 수 있는 기간이 끝나면 호출부에서 캐시 갱신과 이전 화면 복귀를 처리합니다.
// 조회 시점뿐 아니라 편집 중에 마감 시각을 지나도 돌아갑니다. closesAt이 없으면 기다리지 않습니다.
export const useLeaveWhenReminderCloses = (closesAt: number | undefined, onClose: () => void) => {
  useEffect(() => {
    if (closesAt === undefined) return;
    let timer: number;
    const checkClosed = () => {
      const remaining = closesAt - Date.now();
      if (remaining <= 0) {
        onClose();
      } else if (Number.isFinite(remaining)) {
        timer = window.setTimeout(checkClosed, Math.min(remaining, MAX_TIMEOUT));
      }
    };
    checkClosed();
    return () => window.clearTimeout(timer);
  }, [closesAt, onClose]);
};
