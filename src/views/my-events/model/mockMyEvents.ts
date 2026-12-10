import type { EventSummary } from '@/entities/event';

const MOCK_MY_EVENTS: EventSummary[] = [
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
  {
    eventId: 4,
    eventType: 'RECITAL',
    customEventType: null,
    title: '발표회',
    eventAt: '2026-10-01T14:00:00+09:00',
    status: 'DONE',
  },
  {
    eventId: 5,
    eventType: 'FIRST_BIRTHDAY',
    customEventType: null,
    title: '민지의 돌잔치',
    eventAt: '2026-09-20T12:00:00+09:00',
    status: 'DONE',
  },
  {
    eventId: 6,
    eventType: 'BRIDAL_SHOWER',
    customEventType: null,
    title: '수연의 브라이덜샤워',
    eventAt: '2026-07-10T17:00:00+09:00',
    status: 'DONE',
  },
  {
    eventId: 7,
    eventType: 'STUDY_SEMINAR',
    customEventType: null,
    title: '성과 발표회',
    eventAt: '2026-06-05T15:00:00+09:00',
    status: 'DONE',
  },
  {
    eventId: 8,
    eventType: 'GRADUATION',
    customEventType: null,
    title: '졸업전시회',
    eventAt: '2026-02-14T11:00:00+09:00',
    status: 'DONE',
  },
];

export const getMockMyEvents = (variant: string | null) => {
  if (variant === 'empty') return [];
  return variant === 'few' ? MOCK_MY_EVENTS.slice(0, 3) : MOCK_MY_EVENTS;
};
