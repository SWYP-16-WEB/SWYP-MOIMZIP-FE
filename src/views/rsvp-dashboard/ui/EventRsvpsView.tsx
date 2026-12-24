'use client';

import { useQuery } from '@tanstack/react-query';

import { eventRsvpsQueryOptions } from '@/entities/response';
import { ROUTES } from '@/shared/config/routes';

import { RsvpDashboardScreen } from './RsvpDashboardScreen';

interface EventRsvpsViewProps {
  eventId: string;
}

// 4-2 참석 현황 (회원 호스트, /events/[eventId]/rsvps, API-08)
export const EventRsvpsView = ({ eventId }: EventRsvpsViewProps) => {
  const query = useQuery(eventRsvpsQueryOptions(eventId));
  return (
    <RsvpDashboardScreen
      query={query}
      viewer='member'
      reminderHref={ROUTES.eventReminder(eventId)}
      backHref={ROUTES.event(eventId)}
    />
  );
};
