import type { EventStatus } from './eventSummary';
import type { Invitation } from './invitation';

// API-09 내 모임 상세 응답 (6-1 나의 초대장, 1-3 완료된 이벤트)
export type EventDetail = Invitation & {
  eventId: number;
  // 초대장 링크(/invitations/{shareCode})에 쓰는 값입니다.
  shareCode: string;
  // 응답 마감일 (YYYY-MM-DD). 없으면 null입니다.
  rsvpDeadline: string | null;
  // 초대장 수정(API-05)에서 사진을 그대로 둘 때 돌려보내는 값입니다. 없으면 null입니다.
  photoKey: string | null;
  status: EventStatus;
  // 참석 인원 수. 진행 중이면 null, 완료면 참석 응답 수입니다.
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
