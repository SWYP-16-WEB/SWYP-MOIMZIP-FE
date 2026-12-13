import type { EventDetail } from '@/entities/event';
import birthdayImage from '@/shared/assets/images/event-types/birthday.png';

const MOCK_EVENT_DETAIL: EventDetail = {
  eventId: 1,
  shareCode: 'preview0000000000001',
  eventType: 'BIRTHDAY',
  customEventType: null,
  title: '스위프의 생일파티',
  eventAt: '2027-01-01T18:00:00+09:00',
  place: '성수 파티룸',
  rsvpDeadline: null,
  photoUrl: birthdayImage.src,
  photoKey: 'mock-photo-key',
  fee: null,
  settlementInfo: null,
  status: 'IN_PROGRESS',
  edited: false,
  attendingCount: null,
};

// API-09 연동 전 목업입니다. 주소에 ?mock=nophoto를 붙이면 대표 사진이 없는 초대장을 확인합니다.
export const getMockEventDetail = (mock: string | null): EventDetail =>
  mock === 'nophoto' ? { ...MOCK_EVENT_DETAIL, photoUrl: null, photoKey: null } : MOCK_EVENT_DETAIL;
