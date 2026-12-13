import { Suspense } from 'react';

import { EditEventInfo } from '@/views/event-form';

export const instant = false;

export default async function EventEditPage({ params }: PageProps<'/events/[eventId]/edit'>) {
  const { eventId } = await params;
  return (
    <Suspense>
      <EditEventInfo key={eventId} eventId={eventId} />
    </Suspense>
  );
}
