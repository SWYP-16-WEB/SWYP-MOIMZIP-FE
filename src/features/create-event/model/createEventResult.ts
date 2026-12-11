import { isHostCodeFormat } from '@/entities/event';

// API-01의 생성 결과입니다. 퍼블리싱 단계에서는 명시적인 목업 값을 사용합니다.
export type CreateEventResult = {
  eventId: number;
  shareCode: string;
  hostCode: string | null;
};

// 명세에 없는 고정 길이 제한을 두지 않고, URL 경로 안전성만 검사합니다.
const hasPublicShareCode = (value: unknown): value is string => {
  if (
    typeof value !== 'string' ||
    !value ||
    value === '.' ||
    value === '..' ||
    /[\\/?#\s]/.test(value)
  )
    return false;
  try {
    encodeURIComponent(value);
    return true;
  } catch {
    return false;
  }
};

const RESULT_STORAGE_KEY = 'moimzip:create-event-result';

export type CreateEventResultState =
  | { readonly status: 'ready'; readonly result: Readonly<CreateEventResult> }
  | { readonly status: 'loading' | 'missing' | 'invalid' | 'unavailable'; readonly result: null };

export const INITIAL_RESULT_STATE: CreateEventResultState = { status: 'loading', result: null };
export const EMPTY_RESULT_STATE: CreateEventResultState = { status: 'missing', result: null };
const INVALID_RESULT_STATE: CreateEventResultState = { status: 'invalid', result: null };
const UNAVAILABLE_RESULT_STATE: CreateEventResultState = { status: 'unavailable', result: null };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: CreateEventResultState = INITIAL_RESULT_STATE;

const parseCreateEventResult = (stored: string): CreateEventResult | null => {
  try {
    const result: unknown = JSON.parse(stored);
    if (!result || typeof result !== 'object') return null;
    if (
      !('eventId' in result) ||
      typeof result.eventId !== 'number' ||
      !Number.isSafeInteger(result.eventId) ||
      result.eventId <= 0 ||
      !('shareCode' in result) ||
      !hasPublicShareCode(result.shareCode) ||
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

// 같은 저장값에는 같은 snapshot을 반환해 외부 스토어 구독의 불필요한 렌더링을 막습니다.
export const getCreateEventResultState = (): CreateEventResultState => {
  if (typeof window === 'undefined') return INITIAL_RESULT_STATE;
  try {
    const raw = window.sessionStorage.getItem(RESULT_STORAGE_KEY);
    if (
      raw === cachedRaw &&
      cachedState.status !== 'unavailable' &&
      cachedState.status !== 'loading'
    )
      return cachedState;
    cachedRaw = raw;
    const result = raw ? parseCreateEventResult(raw) : null;
    cachedState = !raw
      ? EMPTY_RESULT_STATE
      : result
        ? { status: 'ready', result: Object.freeze(result) }
        : INVALID_RESULT_STATE;
    return cachedState;
  } catch {
    cachedRaw = undefined;
    cachedState = UNAVAILABLE_RESULT_STATE;
    return cachedState;
  }
};

export const refreshCreateEventResult = () => {
  // 구독자가 없더라도 삭제·교체된 관리 코드가 모듈 캐시에 남지 않게 합니다.
  cachedRaw = undefined;
  cachedState = INITIAL_RESULT_STATE;
  listeners.forEach((listener) => listener());
};

export const subscribeCreateEventResult = (listener: () => void) => {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === RESULT_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener('pageshow', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('pageshow', listener);
  };
};

export const saveCreateEventResult = (result: CreateEventResult): boolean => {
  try {
    window.sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(result));
  } catch {
    return false;
  }
  refreshCreateEventResult();
  return true;
};

export const readCreateEventResult = (): CreateEventResult | null => {
  const state = getCreateEventResultState();
  return state.result ? { ...state.result } : null;
};

// 이탈 정리에서는 화면이 읽은 결과와 같을 때만 삭제해 이후 생성 결과를 보호합니다.
export const clearCreateEventResult = (expected?: CreateEventResult): boolean => {
  if (expected) {
    const state = getCreateEventResultState();
    if (state.status === 'unavailable') return false;
    if (
      !state.result ||
      state.result.eventId !== expected.eventId ||
      state.result.shareCode !== expected.shareCode ||
      state.result.hostCode !== expected.hostCode
    )
      return true;
  }
  try {
    window.sessionStorage.removeItem(RESULT_STORAGE_KEY);
  } catch {
    return false;
  }
  refreshCreateEventResult();
  return true;
};
