import { EventDetailView } from '@/views/event-detail';

export const instant = false;

export default async function EventPage({ params }: PageProps<'/events/[eventId]'>) {
  const { eventId } = await params;
  return <EventDetailView eventId={eventId} />;
}
