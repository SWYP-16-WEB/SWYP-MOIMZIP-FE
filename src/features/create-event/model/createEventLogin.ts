import { clearLoginEntryPoint, readLoginEntryPoint, saveLoginEntryPoint } from '@/entities/user';
import { ROUTES } from '@/shared/config/routes';

import type { CreateEventDraft } from './createEventDraft';
import { readDraft, writeDraft } from './draftStorage';

// 외부 로그인으로 이동하기 전에 초안 저장 성공을 확인합니다.
export const prepareCreateEventLogin = (draft: CreateEventDraft): boolean =>
  writeDraft(draft) && saveLoginEntryPoint('prep_3_3');

// 로그인 콜백에서 인증 성공을 확인한 뒤 사용할 복귀 경로입니다.
// 3-3에서 들어왔고 초안을 복원할 수 있을 때만 7-1로 돌아갑니다.
export const getCreateEventLoginReturnPath = (): string | null => {
  try {
    const { draft, storageAvailable } = readDraft();
    return readLoginEntryPoint() === 'prep_3_3' && storageAvailable && draft?.eventType
      ? ROUTES.createChecklist
      : null;
  } catch {
    return null;
  }
};

// 생성 흐름을 벗어나면 3-3 진입 정보만 지웁니다. 다른 진입 위치는 그대로 둡니다.
export const clearCreateEventLoginEntry = (): boolean => clearLoginEntryPoint('prep_3_3');
