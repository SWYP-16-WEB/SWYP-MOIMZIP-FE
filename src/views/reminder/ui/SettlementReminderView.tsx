import { ExistingReminderView } from './ExistingReminderView';

interface SettlementReminderViewProps {
  eventId: string;
}

// 2-3 정산 리마인드 (1-3에서 진입)
export const SettlementReminderView = ({ eventId }: SettlementReminderViewProps) => (
  <ExistingReminderView key={eventId} target={{ kind: 'settlement', eventId }} />
);
