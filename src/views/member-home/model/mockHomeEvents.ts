import type { EventSummary } from '@/entities/event';

// API-09(size=3) 연동 전 퍼블리싱용 목업입니다. 연동 시 이 파일을 지우고 목록 조회 훅으로 바꿉니다.
// 빈 상태는 `/home?events=empty`로 확인합니다.
const MOCK_HOME_EVENTS: EventSummary[] = [
  {
    eventId: 1,
    eventType: 'BIRTHDAY',
    customEventType: null,
    title: '생일파티',
    eventAt: '2027-01-01T18:00:00+09:00',
    status: 'IN_PROGRESS',
  },
  {
    eventId: 2,
    eventType: 'YEAR_END_PARTY',
    customEventType: null,
    title: '서영의 연말파티',
    eventAt: '2026-12-20T19:00:00+09:00',
    status: 'IN_PROGRESS',
  },
  {
    eventId: 3,
    eventType: 'HOUSE_PARTY',
    customEventType: null,
    title: '현석의 홈파티',
    eventAt: '2026-10-15T18:30:00+09:00',
    status: 'DONE',
  },
];

export const getMockHomeEvents = (variant: string | null) =>
  variant === 'empty' ? [] : MOCK_HOME_EVENTS;
