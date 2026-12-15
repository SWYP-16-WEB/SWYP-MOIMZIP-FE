'use client';

import { useEventDetailQuery } from '../model/useEventDetailQuery';
import { EventDetailFallback } from './EventDetailFallback';
import { InProgressEventView } from './InProgressEventView';
import { PastEventView } from './PastEventView';

interface EventDetailViewProps {
  eventId: string;
}

// /events/[eventId]: 상세(API-09)를 불러온 뒤 status로 6-1(진행 중)과 1-3(완료)을 나눕니다.
export const EventDetailView = ({ eventId }: EventDetailViewProps) => {
  const { event, isRetryableError, isFetching, refetch } = useEventDetailQuery(eventId);

  if (event)
    return event.status === 'DONE' ? (
      <PastEventView event={event} />
    ) : (
      <InProgressEventView event={event} />
    );
  if (isRetryableError)
    return (
      <EventDetailFallback error={{ isRetrying: isFetching, onRetry: () => void refetch() }} />
    );
  return <EventDetailFallback />;
};
