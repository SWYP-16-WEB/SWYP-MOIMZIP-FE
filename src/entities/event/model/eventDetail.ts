import type { EventStatus } from './eventSummary';
import type { Invitation } from './invitation';

// API-09 상세 조회 · API-05 수정 응답.
export type EventDetail = Invitation & {
  eventId: number;
  shareCode: string;
  rsvpDeadline: string | null;
  photoKey: string | null;
  status: EventStatus;
  attendingCount: number | null;
};

// API-05는 선택값도 포함해 덮어씁니다. 유형·체크리스트·리마인드는 수정하지 않습니다.
export type UpdateEventRequest = Pick<
  EventDetail,
  'title' | 'eventAt' | 'place' | 'rsvpDeadline' | 'settlementInfo' | 'fee' | 'photoKey'
>;

export const getKstDate = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(now);

// 행사 시작 후에도 당일에는 수정할 수 있고 KST 다음 날부터 종료됩니다.
export const hasEventEnded = (eventAt: string, now = new Date()) =>
  eventAt.slice(0, 10) < getKstDate(now);
