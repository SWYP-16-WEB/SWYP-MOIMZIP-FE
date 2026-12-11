import { MOCK_EVENT_RSVPS } from '@/entities/response';
import { ROUTES } from '@/shared/config/routes';

import { RsvpDashboard } from './RsvpDashboard';

interface EventRsvpsViewProps {
  eventId: string;
}

// 4-2 참석 현황 (회원 호스트, /events/[eventId]/rsvps). 연동 시 API-08 응답으로 바꿉니다. (지금은 목데이터)
export const EventRsvpsView = ({ eventId }: EventRsvpsViewProps) => (
  <RsvpDashboard data={MOCK_EVENT_RSVPS} reminderHref={ROUTES.eventReminder(eventId)} />
);
