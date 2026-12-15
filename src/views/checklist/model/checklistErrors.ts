export const getChecklistErrorCode = (error: unknown): string | null =>
  typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
    ? error.code
    : null;

export const CHECKLIST_ENDED_MESSAGE = '종료된 이벤트는 수정할 수 없어요.';

// 기능명세서 7-1-2의 오류 문구입니다. 체크 성공 시에는 별도 토스트를 띄우지 않습니다.
const CHECKLIST_ERROR_MESSAGES = {
  EVENT_ENDED: CHECKLIST_ENDED_MESSAGE,
  CHECKLIST_ITEM_NOT_FOUND: '이미 삭제된 항목이에요.',
} as const;

export const getChecklistNotice = (error: unknown): string | null => {
  const code = getChecklistErrorCode(error);
  return code && Object.hasOwn(CHECKLIST_ERROR_MESSAGES, code)
    ? CHECKLIST_ERROR_MESSAGES[code as keyof typeof CHECKLIST_ERROR_MESSAGES]
    : null;
};

// 재시도로 해결되지 않는 접근 오류는 쓰기와 재시도를 중단합니다.
export const hasChecklistAccessError = (error: unknown) =>
  ['EVENT_ENDED', 'EVENT_NOT_FOUND', 'FORBIDDEN', 'UNAUTHENTICATED'].includes(
    getChecklistErrorCode(error) ?? '',
  );
