import type { EventType } from './eventType';

// API-02: 생성 전 추천은 content만 반환합니다. 임시 id는 화면에서 부여합니다.
export type GenerateChecklistRequest = {
  eventType: EventType;
  customEventType: string | null;
  title: string;
  eventAt?: string | null;
  place?: string | null;
};
export type GenerateChecklistResponse = { items: { content: string }[] };

// API-03·22 공통 응답 / API-04 완료 여부 변경 응답
export type ChecklistItem = {
  itemId: number;
  content: string;
  memo: string | null;
  purchaseUrl: string | null;
  isDone: boolean;
};
export type ChecklistResponse = { items: ChecklistItem[] };
export type UpdateChecklistItemRequest = { isDone: boolean };
