import { isApiError, isSessionError } from '@/shared/api/apiError';

const getErrorCode = (error: unknown) => (isApiError(error) ? error.code : null);

export const CHECKLIST_ENDED_MESSAGE = '종료된 이벤트는 수정할 수 없어요.';
// AI 추천(API-02·22) 1회 실패 안내입니다. 2회 연속 실패하면 AI_UNAVAILABLE_MESSAGE로 바꿉니다. (2026-12-18 기획 확정)
export const AI_RETRY_MESSAGE = 'AI 추천을 불러오지 못했어요. 다시 시도해 주세요.';
export const AI_UNAVAILABLE_MESSAGE =
  '현재 AI 추천을 불러올 수 없어요. 준비물을 직접 추가하거나 그대로 진행해 주세요.';
const EVENT_NOT_FOUND_MESSAGE = '존재하지 않거나 보관 기간이 만료된 이벤트예요.';
const FORBIDDEN_MESSAGE = '접근 권한이 없는 이벤트예요.';
const SESSION_EXPIRED_MESSAGE = '로그인이 만료되었어요. 다시 로그인해 주세요.';

// 기능명세서 7-1-2의 오류 문구입니다. 체크 성공 시에는 별도 토스트를 띄우지 않습니다.
const CHECKLIST_ERROR_MESSAGES: Partial<Record<string, string>> = {
  EVENT_ENDED: CHECKLIST_ENDED_MESSAGE,
  CHECKLIST_ITEM_NOT_FOUND: '이미 삭제된 항목이에요.',
};

export const getChecklistNotice = (error: unknown) =>
  CHECKLIST_ERROR_MESSAGES[getErrorCode(error) ?? ''] ?? null;

export const isChecklistEnded = (error: unknown) => getErrorCode(error) === 'EVENT_ENDED';
export const isChecklistItemMissing = (error: unknown) =>
  getErrorCode(error) === 'CHECKLIST_ITEM_NOT_FOUND';
export const isChecklistValidationError = (error: unknown) =>
  getErrorCode(error) === 'VALIDATION_FAILED';

export const CHECKLIST_LIMIT_MESSAGE = '준비물은 최대 50개까지 추가할 수 있어요.';
// API-04 항목 추가는 50개 상한을 필드 없는 VALIDATION_FAILED(빈 errors)로 막습니다.
export const isChecklistLimitError = (error: unknown) =>
  isApiError(error) && error.code === 'VALIDATION_FAILED' && error.errors.length === 0;

// 다시 요청해도 소용없는 접근 오류는 6-1 상세 조회와 같이 회원 홈(5-1)으로 보냅니다.
// 404·403 모두 안내 후 이동합니다. 401은 MemberGuard가 로그인 화면으로 보냅니다.
export const getChecklistRedirect = (error: unknown) => {
  const code = getErrorCode(error);
  if (code === 'EVENT_NOT_FOUND') return { message: EVENT_NOT_FOUND_MESSAGE };
  if (code === 'FORBIDDEN') return { message: FORBIDDEN_MESSAGE };
  return null;
};

// 생성 전 7-1(API-02)은 로그인 만료를 안내합니다. 화면 이동은 MemberGuard가 처리합니다.
export const getGenerationNotice = (error: unknown) =>
  isSessionError(error) ? SESSION_EXPIRED_MESSAGE : getChecklistNotice(error);

// 재시도로 해결되지 않는 오류입니다. 이동·로그인 안내가 따로 처리합니다.
export const isChecklistBlocked = (error: unknown) =>
  isSessionError(error) || isChecklistEnded(error) || getChecklistRedirect(error) !== null;

// 마지막 시도부터 거꾸로 연속된 AI 실패만 셉니다. 429 등 다른 오류는 AI 실패 횟수에 넣지 않습니다.
export const countAiFailures = (errors: unknown[]) => {
  let count = 0;
  for (let index = errors.length - 1; index >= 0; index -= 1) {
    if (getErrorCode(errors[index]) !== 'AI_GENERATION_FAILED') break;
    count += 1;
  }
  return count;
};
