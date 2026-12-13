import type { EventDetail } from '@/entities/event';
import homePartyImage from '@/shared/assets/images/event-types/home-party.png';

// 완료된 이벤트(1-3) 목업입니다. API-09 상세 응답 중 status가 DONE인 경우를 흉내 냅니다.
// 행사 다음 날부터 +48시간 전까지는 참가비·정산 정보가 응답에 남아 있을 수 있어 값을 채워 둡니다. (화면에는 그리지 않음)
const MOCK_PAST_EVENT: EventDetail = {
  eventId: 1,
  shareCode: 'preview0000000000001',
  eventType: 'HOUSE_PARTY',
  customEventType: null,
  title: '현석의 홈파티',
  eventAt: '2026-10-15T18:00:00+09:00',
  place: '현석의 집',
  rsvpDeadline: null,
  photoUrl: null,
  photoKey: null,
  fee: 10000,
  settlementInfo: '회비는 당일 현금으로',
  status: 'DONE',
  edited: false,
  attendingCount: 5,
};

// API-09 연동 전 목업입니다. ?mock=done은 대표 사진 없음, ?mock=done-photo는 대표 사진 있음입니다.
export const isMockPastEvent = (mock: string | undefined) =>
  mock === 'done' || mock === 'done-photo';

export const getMockPastEvent = (mock: string | undefined): EventDetail =>
  mock === 'done-photo'
    ? { ...MOCK_PAST_EVENT, photoUrl: homePartyImage.src, photoKey: 'mock-photo-key' }
    : MOCK_PAST_EVENT;
