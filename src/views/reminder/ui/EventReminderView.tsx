import { ExistingReminderView } from './ExistingReminderView';

interface EventReminderViewProps {
  eventId: string;
}
export const EventReminderView = ({ eventId }: EventReminderViewProps) => (
  <ExistingReminderView key={eventId} target={{ kind: 'member', eventId }} />
);
