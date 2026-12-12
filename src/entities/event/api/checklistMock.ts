import type { ChecklistItem } from '../model/checklist';

const CONTENTS = [
  '파티룸 예약',
  '케이크 주문',
  '풍선, 가랜드',
  '일회용 식기, 컵',
  '블루투스 스피커',
  '음료, 주류, 물',
  '디저트 플래터',
  '과자, 젤리 등 간식',
];

// 개발 환경에서만 ?checklist=empty|initial|error|recover|rate-limit|loading|save-error|ended|missing-item|validation-error로 분기를 확인합니다.
export const getChecklistMockScenario = () =>
  process.env.NODE_ENV === 'development' && typeof window !== 'undefined'
    ? (new URLSearchParams(window.location.search).get('checklist') ?? 'ready')
    : 'ready';

export const createMockChecklistItems = (): ChecklistItem[] =>
  CONTENTS.map((content, index) => ({
    itemId: index + 1,
    content,
    memo: null,
    purchaseUrl: null,
    isDone: [0, 3, 7].includes(index),
  }));

export class ChecklistMockError extends Error {
  constructor(
    public readonly code:
      | 'AI_GENERATION_FAILED'
      | 'TOO_MANY_ATTEMPTS'
      | 'CHECKLIST_ITEM_NOT_FOUND'
      | 'EVENT_ENDED'
      | 'VALIDATION_FAILED',
    public readonly errors: { field: string; message: string }[] = [],
  ) {
    super(code);
  }
}

const generationAttempts = new Map<string, number>();
export const waitForChecklistMock = async (key: string, generating: boolean) => {
  const scenario = getChecklistMockScenario();
  await new Promise<void>((resolve) => setTimeout(resolve, scenario === 'loading' ? 30_000 : 450));
  if (!generating) return;
  const attempts = (generationAttempts.get(key) ?? 0) + 1;
  generationAttempts.set(key, attempts);
  if (scenario === 'rate-limit') throw new ChecklistMockError('TOO_MANY_ATTEMPTS');
  if (scenario === 'error' || (scenario === 'recover' && attempts === 1)) {
    throw new ChecklistMockError('AI_GENERATION_FAILED');
  }
};

// 실제 서버 저장 대신 탭 내 메모리에 보관합니다. 이벤트별로 분리하며 API 응답에는 목업 제어값을 섞지 않습니다.
export const checklistMockStore = new Map<string, ChecklistItem[]>();

export const getMockChecklistItems = (eventId: string): ChecklistItem[] =>
  checklistMockStore.get(eventId) ??
  (['initial', 'empty', 'error', 'recover', 'rate-limit'].includes(getChecklistMockScenario())
    ? []
    : createMockChecklistItems());
