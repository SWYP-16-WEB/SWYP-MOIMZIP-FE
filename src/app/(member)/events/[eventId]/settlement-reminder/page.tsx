import { SettlementReminderView } from '@/views/reminder';

export const instant = false;
export default async function EventSettlementReminderPage({
  params,
}: PageProps<'/events/[eventId]/settlement-reminder'>) {
  const { eventId } = await params;
  return <SettlementReminderView eventId={eventId} />;
}
