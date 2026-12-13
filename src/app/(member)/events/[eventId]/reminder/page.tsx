import { EventReminderView } from '@/views/reminder';

export const instant = false;
export default async function EventReminderPage({
  params,
}: PageProps<'/events/[eventId]/reminder'>) {
  const { eventId } = await params;
  return <EventReminderView eventId={eventId} />;
}
