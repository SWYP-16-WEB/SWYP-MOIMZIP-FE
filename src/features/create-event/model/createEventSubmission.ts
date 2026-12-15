import { atom } from 'jotai';

import type { CreateEventResult } from '@/entities/event';

// 결과 저장 실패 후 화면을 오가도 일회성 hostCode를 메모리에 유지합니다.
export const pendingCreateEventResultAtom = atom<CreateEventResult | null>(null);
const ATTEMPT_KEY = 'moimzip:create-event-attempt';

// 응답이 유실된 새로고침은 재생성이 안전한지 판단할 수 없어 새 POST를 막습니다.
export const hasCreateEventAttempt = () => {
  try {
    return window.sessionStorage.getItem(ATTEMPT_KEY) !== null;
  } catch {
    return true;
  }
};

// POST 전에 가드를 보관할 수 없으면 생성하지 않습니다. 관리 코드는 저장하지 않습니다.
export const beginCreateEventAttempt = () => {
  if (hasCreateEventAttempt()) return false;
  try {
    window.sessionStorage.setItem(ATTEMPT_KEY, 'pending');
    return true;
  } catch {
    return false;
  }
};

export const clearCreateEventAttempt = () => {
  try {
    window.sessionStorage.removeItem(ATTEMPT_KEY);
    return true;
  } catch {
    return false;
  }
};
