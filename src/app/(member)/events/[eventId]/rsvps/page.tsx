import { EventRsvpsView } from '@/views/rsvp-dashboard';

export const instant = false;

export default async function EventRsvpsPage({ params }: PageProps<'/events/[eventId]/rsvps'>) {
  const { eventId } = await params;
  return <EventRsvpsView eventId={eventId} />;
}
