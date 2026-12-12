export const getChecklistErrorCode = (error: unknown): string | null =>
  typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
    ? error.code
    : null;

export const CHECKLIST_LIMIT_MESSAGE = '준비물은 최대 50개까지 추가할 수 있어요.';

export const CHECKLIST_ENDED_MESSAGE = '종료된 이벤트는 수정할 수 없어요.';

// 기능명세서 7-1-2의 오류 문구입니다. 체크 성공 시에는 별도 토스트를 띄우지 않습니다.
const CHECKLIST_ERROR_MESSAGES = {
  EVENT_ENDED: CHECKLIST_ENDED_MESSAGE,
  CHECKLIST_ITEM_NOT_FOUND: '이미 삭제된 항목이에요.',
  TOO_MANY_ATTEMPTS: 'AI 추천 요청이 많아요. 잠시 후 다시 시도해 주세요.',
} as const;

export const getChecklistNotice = (error: unknown): string | null => {
  const code = getChecklistErrorCode(error);
  return code && Object.hasOwn(CHECKLIST_ERROR_MESSAGES, code)
    ? CHECKLIST_ERROR_MESSAGES[code as keyof typeof CHECKLIST_ERROR_MESSAGES]
    : null;
};
export const getChecklistErrorMessage = (error: unknown) =>
  getChecklistNotice(error) ?? '완료 상태를 저장하지 못했어요. 다시 시도해 주세요.';
