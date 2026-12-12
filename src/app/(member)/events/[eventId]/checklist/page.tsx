import { EventChecklistView } from '@/views/checklist';

export const instant = false;

export default async function EventChecklistPage({
  params,
}: PageProps<'/events/[eventId]/checklist'>) {
  const { eventId } = await params;
  return <EventChecklistView eventId={eventId} />;
}
