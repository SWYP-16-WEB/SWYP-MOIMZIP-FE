import type { ListCardTone } from '@/shared/ui';

import type { EventType } from './eventType';

export type EventStatus = 'IN_PROGRESS' | 'DONE';

export type EventSummary = {
  eventId: number;
  eventType: EventType;
  customEventType: string | null;
  title: string;
  eventAt: string;
  status: EventStatus;
};

// API-09 내 모임 목록 응답. 전체 개수·페이지 수는 주지 않습니다.
export type MyEventsResponse = {
  items: EventSummary[];
  hasNext: boolean;
};

interface EventStatusMeta {
  label: string;
  tone: ListCardTone;
}

export const EVENT_STATUS_META = {
  IN_PROGRESS: { label: '진행중', tone: 'lime' },
  DONE: { label: '완료', tone: 'secondary' },
} as const satisfies Record<EventStatus, EventStatusMeta>;
