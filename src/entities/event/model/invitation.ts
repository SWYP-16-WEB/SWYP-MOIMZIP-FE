import type { EventType } from './eventType';

// 초대장 카드에 보여 주는 이벤트 정보 (API-06 초대장 조회 · API-09 내 모임 응답 기준)
export interface Invitation {
  title: string;
  eventType: EventType;
  // eventType이 CUSTOM일 때 사용자가 직접 입력한 유형 이름입니다.
  customEventType: string | null;
  // ISO 8601 datetime (예: 2027-01-01T18:00:00+09:00)
  eventAt: string;
  place: string;
  photoUrl: string | null;
  // 참가비(원). 없으면 null입니다.
  fee: number | null;
  settlementInfo: string | null;
  // 호스트가 초대장을 수정했는지 여부입니다.
  edited: boolean;
}

// API-06 초대장 조회 응답 (2-1 게스트 화면). 카드 정보에 응답 가능 여부가 더해집니다.
export interface GuestInvitation extends Invitation {
  // 응답 마감일 (YYYY-MM-DD). 없으면 null입니다.
  rsvpDeadline: string | null;
  rsvpOpen: boolean;
}
