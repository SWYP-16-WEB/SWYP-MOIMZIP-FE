import { Suspense } from 'react';

import { EventDetailView } from '@/views/event-detail';
import { getMockPastEvent, isMockPastEvent, PastEventView } from '@/views/past-event';

export const instant = false;

// API-09 상세 응답의 status로 6-1(IN_PROGRESS)과 1-3(DONE)을 나눕니다.
// 연동 전에는 `?mock=done|done-photo`로 1-3을 확인합니다. (views/past-event/model/mockPastEvent.ts)
export default async function EventPage({ params, searchParams }: PageProps<'/events/[eventId]'>) {
  const { eventId } = await params;
  const { mock } = await searchParams;
  const mockValue = typeof mock === 'string' ? mock : undefined;

  if (isMockPastEvent(mockValue)) return <PastEventView event={getMockPastEvent(mockValue)} />;

  // 6-1은 목업 상태 전환 쿼리(?mock=)를 화면에서 읽으므로 Suspense로 감쌉니다.
  return (
    <Suspense>
      <EventDetailView eventId={eventId} />
    </Suspense>
  );
}
