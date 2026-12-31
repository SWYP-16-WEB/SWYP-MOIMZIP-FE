import type { EventReminder, EventType } from '@/entities/event';

export interface CreateEventChecklistItem {
  // API 전송용 ID가 아니라 작성 중 항목을 구분하는 키입니다.
  id: string;
  content: string;
  memo: string | null;
  purchaseUrl: string | null;
  isDone: boolean;
}

export interface CreateEventReminder {
  reminderAt: string | null;
  title: string;
  message: string;
}

// API-01 필드를 기준으로 하되, 작성 중 필수 값은 비어 있을 수 있습니다.
// photoUrl과 체크리스트 id는 화면용이며 최종 요청을 만들 때 제외합니다.
export interface CreateEventDraft {
  eventType: EventType | null;
  customEventType: string | null;
  title: string;
  eventAt: string | null;
  // 날짜·시간 중 한쪽만 입력한 상태도 복원하기 위한 화면용 값입니다. API 요청에서는 제외합니다.
  eventDate?: string | null;
  eventTime?: string;
  place: string;
  rsvpDeadline: string | null;
  settlementInfo: string | null;
  fee: number | null;
  photoKey: string | null;
  // 업로드된 원격 주소만 보관하며 File·blob/data URL은 저장하지 않습니다.
  photoUrl: string | null;
  checklistItems: CreateEventChecklistItem[];
  // 화면용 생성 이력입니다. 모두 삭제한 빈 목록을 새로고침해도 다시 추천하지 않습니다. API 본문에는 제외합니다.
  checklistInitialized?: boolean;
  // 추천 사용 이력은 GA4에만 사용하며 생성 API에는 보내지 않습니다.
  usedAi?: boolean;
  reminder: CreateEventReminder | null;
  // 정산 리마인드(3-2B 진입). 이 값이 생기기 전에 저장한 초안에는 없을 수 있습니다.
  settlementReminder?: EventReminder | null;
}

export type CreateEventDraftUpdate =
  Partial<CreateEventDraft> | ((draft: CreateEventDraft) => Partial<CreateEventDraft>);

export const createInitialDraft = (): CreateEventDraft => ({
  eventType: null,
  customEventType: null,
  title: '',
  eventAt: null,
  place: '',
  rsvpDeadline: null,
  settlementInfo: null,
  fee: null,
  photoKey: null,
  photoUrl: null,
  checklistItems: [],
  checklistInitialized: false,
  usedAi: false,
  reminder: null,
  settlementReminder: null,
});
