import { ROUTES } from '@/shared/config/routes';

import type { CreateEventDraft } from './createEventDraft';
import { readDraft, writeDraft } from './draftStorage';

const LOGIN_ENTRY_POINT_KEY = 'login_entry_point';
const PREPARATION_ENTRY_POINT = 'prep_3_3';

// 외부 로그인으로 이동하기 전에 초안 저장 성공을 확인합니다.
export const prepareCreateEventLogin = (draft: CreateEventDraft): boolean => {
  if (!writeDraft(draft)) return false;
  try {
    window.sessionStorage.setItem(LOGIN_ENTRY_POINT_KEY, PREPARATION_ENTRY_POINT);
    return true;
  } catch {
    return false;
  }
};

// 로그인 콜백에서 인증 성공을 확인한 뒤 사용할 복귀 경로입니다.
// 저장된 임의 URL을 사용하지 않고 알려진 진입점만 허용합니다.
export const getCreateEventLoginReturnPath = (): string | null => {
  try {
    const entryPoint = window.sessionStorage.getItem(LOGIN_ENTRY_POINT_KEY);
    const { draft, storageAvailable } = readDraft();
    return entryPoint === PREPARATION_ENTRY_POINT && storageAvailable && draft?.eventType
      ? ROUTES.createChecklist
      : null;
  } catch {
    return null;
  }
};

export const clearCreateEventLoginEntry = (): boolean => {
  try {
    if (window.sessionStorage.getItem(LOGIN_ENTRY_POINT_KEY) === PREPARATION_ENTRY_POINT) {
      window.sessionStorage.removeItem(LOGIN_ENTRY_POINT_KEY);
    }
    return true;
  } catch {
    return false;
  }
};
