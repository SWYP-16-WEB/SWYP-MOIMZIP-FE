import { Suspense } from 'react';

import { EventDetailView } from '@/views/event-detail';

export const instant = false;

// 목업 상태 전환 쿼리(?mock=)를 읽으므로 Suspense로 감쌉니다. 완료된 이벤트(1-3) 분기는 해당 화면을 구현할 때 추가합니다.
export default async function EventPage({ params }: PageProps<'/events/[eventId]'>) {
  const { eventId } = await params;
  return (
    <Suspense>
      <EventDetailView eventId={eventId} />
    </Suspense>
  );
}
