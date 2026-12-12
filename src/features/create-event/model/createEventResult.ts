import { isHostCodeFormat } from '@/entities/event';

// API-01의 생성 결과입니다. 퍼블리싱 단계에서는 명시적인 목업 값을 사용합니다.
export type CreateEventResult = {
  eventId: number;
  shareCode: string;
  hostCode: string | null;
};

const RESULT_STORAGE_KEY = 'moimzip:create-event-result';

export const saveCreateEventResult = (result: CreateEventResult): boolean => {
  try {
    window.sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(result));
    return true;
  } catch {
    return false;
  }
};

export const readCreateEventResult = (): CreateEventResult | null => {
  try {
    const stored = window.sessionStorage.getItem(RESULT_STORAGE_KEY);
    if (!stored) return null;
    const result: unknown = JSON.parse(stored);
    if (!result || typeof result !== 'object') return null;
    if (
      !('eventId' in result) ||
      typeof result.eventId !== 'number' ||
      !Number.isSafeInteger(result.eventId) ||
      result.eventId <= 0 ||
      !('shareCode' in result) ||
      typeof result.shareCode !== 'string' ||
      !/^[a-zA-Z0-9]{20}$/.test(result.shareCode) ||
      !('hostCode' in result) ||
      (result.hostCode !== null &&
        (typeof result.hostCode !== 'string' || !isHostCodeFormat(result.hostCode)))
    )
      return null;
    return { eventId: result.eventId, shareCode: result.shareCode, hostCode: result.hostCode };
  } catch {
    return null;
  }
};

export const clearCreateEventResult = (): boolean => {
  try {
    window.sessionStorage.removeItem(RESULT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
};
