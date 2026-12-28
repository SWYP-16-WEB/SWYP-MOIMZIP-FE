import { EVENT_TYPES, getEventAt, hasSettlementDetail } from '@/entities/event';

import type {
  CreateEventChecklistItem,
  CreateEventDraft,
  CreateEventReminder,
} from './createEventDraft';

export const DRAFT_STORAGE_KEY = 'moimzip:create-event-draft';
const DRAFT_STORAGE_VERSION = 1;

const hasRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasNullableString = (value: unknown): value is string | null =>
  value === null || typeof value === 'string';

const hasRemotePhotoUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
};

const hasChecklistItem = (value: unknown): value is CreateEventChecklistItem =>
  hasRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.content === 'string' &&
  hasNullableString(value.memo) &&
  hasNullableString(value.purchaseUrl) &&
  typeof value.isDone === 'boolean';

const hasReminder = (value: unknown): value is CreateEventReminder =>
  hasRecord(value) &&
  hasNullableString(value.reminderAt) &&
  typeof value.title === 'string' &&
  typeof value.message === 'string';

// 완성 여부·제출 가능 여부가 아니라 저장 데이터의 구조만 검사합니다.
const hasDraft = (value: unknown): value is CreateEventDraft =>
  hasRecord(value) &&
  (value.eventType === null || EVENT_TYPES.some((eventType) => eventType === value.eventType)) &&
  hasNullableString(value.customEventType) &&
  typeof value.title === 'string' &&
  hasNullableString(value.eventAt) &&
  (value.eventDate === undefined || hasNullableString(value.eventDate)) &&
  (value.eventTime === undefined || typeof value.eventTime === 'string') &&
  typeof value.place === 'string' &&
  hasNullableString(value.rsvpDeadline) &&
  hasNullableString(value.settlementInfo) &&
  (value.fee === null || (typeof value.fee === 'number' && Number.isFinite(value.fee))) &&
  hasNullableString(value.photoKey) &&
  (value.photoUrl === null || hasRemotePhotoUrl(value.photoUrl)) &&
  Array.isArray(value.checklistItems) &&
  value.checklistItems.every(hasChecklistItem) &&
  (value.checklistInitialized === undefined || typeof value.checklistInitialized === 'boolean') &&
  (value.usedAi === undefined || typeof value.usedAi === 'boolean') &&
  (value.reminder === null || hasReminder(value.reminder)) &&
  (value.settlementReminder === undefined ||
    value.settlementReminder === null ||
    (hasReminder(value.settlementReminder) && value.settlementReminder.reminderAt !== null));

// 기존 ID를 우선 보존하고 충돌한 항목만 안정적인 새 키를 부여합니다.
const copyChecklistItems = (items: CreateEventChecklistItem[]): CreateEventChecklistItem[] => {
  const reservedIds = new Set(items.map(({ id }) => id));
  const seenIds = new Set<string>();
  const getUniqueId = (id: string, suffix = 2): string => {
    const candidate = `${id}-${suffix}`;
    return reservedIds.has(candidate) ? getUniqueId(id, suffix + 1) : candidate;
  };
  return items.map(({ id, content, memo, purchaseUrl, isDone }) => {
    const nextId = seenIds.has(id) ? getUniqueId(id) : id;
    seenIds.add(id);
    reservedIds.add(nextId);
    return { id: nextId, content, memo, purchaseUrl, isDone };
  });
};

// 저장 대상 필드만 복사해 File 등 화면 전용 값이 저장소에 섞이지 않게 합니다.
export const copyDraft = (draft: CreateEventDraft): CreateEventDraft => ({
  eventType: draft.eventType,
  // 직접 입력 유형의 이름은 3-2에서 작성한 초대장 제목을 사용합니다.
  customEventType: draft.eventType === 'CUSTOM' && draft.title.trim() ? draft.title : null,
  title: draft.title,
  eventAt: draft.eventAt,
  ...(draft.eventDate !== undefined ? { eventDate: draft.eventDate } : {}),
  ...(draft.eventTime !== undefined ? { eventTime: draft.eventTime } : {}),
  place: draft.place,
  rsvpDeadline: draft.rsvpDeadline,
  settlementInfo: draft.settlementInfo,
  fee: draft.fee,
  photoKey: draft.photoKey,
  // OS 선택기의 임시 blob/data URL은 로그인 왕복 후 복원할 수 없습니다.
  photoUrl: hasRemotePhotoUrl(draft.photoUrl) ? draft.photoUrl : null,
  checklistItems: copyChecklistItems(draft.checklistItems),
  usedAi: draft.usedAi === true,
  checklistInitialized: draft.checklistInitialized ?? draft.checklistItems.length > 0,
  reminder: draft.reminder
    ? {
        reminderAt: draft.reminder.reminderAt,
        title: draft.reminder.title,
        message: draft.reminder.message,
      }
    : null,
  settlementReminder: draft.settlementReminder
    ? {
        reminderAt: draft.settlementReminder.reminderAt,
        title: draft.settlementReminder.title,
        message: draft.settlementReminder.message,
      }
    : null,
});

// 실제로 변경한 날짜·시간만 병합한 뒤 완성된 일시를 계산합니다.
export const mergeDraft = (
  draft: CreateEventDraft,
  patch: Partial<CreateEventDraft>,
): CreateEventDraft => {
  const merged = { ...draft, ...patch };
  if (patch.eventDate !== undefined || patch.eventTime !== undefined) {
    const date =
      merged.eventDate !== undefined ? merged.eventDate : (merged.eventAt?.slice(0, 10) ?? null);
    const time = merged.eventTime ?? merged.eventAt?.slice(11, 16) ?? '';
    merged.eventDate = date;
    merged.eventTime = time;
    merged.eventAt = getEventAt(date, time);
  }
  // 행사 일시를 바꾸면 이전 일시를 기준으로 저장한 리마인드 예약을 비웁니다.
  // 같은 갱신에서 새 예약을 명시한 경우에는 그 값을 보존합니다.
  const eventAtChanged =
    merged.eventAt !== draft.eventAt &&
    (merged.eventAt === null ||
      draft.eventAt === null ||
      Date.parse(merged.eventAt) !== Date.parse(draft.eventAt));
  if (eventAtChanged && patch.reminder === undefined) merged.reminder = null;
  if (eventAtChanged && patch.settlementReminder === undefined) merged.settlementReminder = null;
  // 참가비와 정산정보를 모두 지우면 정산 리마인드도 비웁니다.
  if (!hasSettlementDetail(merged)) merged.settlementReminder = null;
  return copyDraft(merged);
};

export const readDraft = (): { draft: CreateEventDraft | null; storageAvailable: boolean } => {
  try {
    const stored = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!stored) return { draft: null, storageAvailable: true };
    let parsed: unknown;
    try {
      parsed = JSON.parse(stored);
    } catch {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      return { draft: null, storageAvailable: true };
    }
    if (!hasRecord(parsed) || parsed.version !== DRAFT_STORAGE_VERSION || !hasDraft(parsed.draft)) {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      return { draft: null, storageAvailable: true };
    }
    return { draft: copyDraft(parsed.draft), storageAvailable: true };
  } catch {
    return { draft: null, storageAvailable: false };
  }
};

export const writeDraft = (draft: CreateEventDraft): boolean => {
  try {
    window.sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ version: DRAFT_STORAGE_VERSION, draft: copyDraft(draft) }),
    );
    return true;
  } catch {
    return false;
  }
};

export const removeDraft = (): boolean => {
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
};
