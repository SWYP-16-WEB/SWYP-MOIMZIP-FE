'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';

import {
  eventDetailQueryKey,
  getEventDetail,
  getEventFailure,
  hasEventEnded,
} from '@/entities/event';
import { useShareInvitation } from '@/features/share-invitation';
import { isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

const subscribeNothing = () => () => {};
const getOrigin = () => window.location.origin;
const getServerOrigin = () => '';

export const useEventDetail = (eventId: string) => {
  const router = useRouter();
  const { showToast } = useToast();
  const handled = useRef(false);
  const query = useQuery({
    queryKey: eventDetailQueryKey(eventId),
    queryFn: ({ signal }) => getEventDetail(eventId, signal),
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const failure = getEventFailure(query.error);
  const destination = failure?.destination;
  const message = failure?.message;
  useEffect(() => {
    if (!destination || handled.current) return;
    handled.current = true;
    if (message) showToast(message);
    router.replace(destination === 'home' ? ROUTES.memberHome : ROUTES.event(eventId));
  }, [destination, message, eventId, router, showToast]);
  const event = query.data;
  const origin = useSyncExternalStore(subscribeNothing, getOrigin, getServerOrigin);
  const shareUrl =
    origin && event
      ? new URL(ROUTES.invitation(encodeURIComponent(event.shareCode)), origin).href
      : '';
  const {
    isPending: isSharePending,
    handleCopyLink,
    handleShare,
  } = useShareInvitation({
    url: shareUrl,
    title: event?.title ?? '',
    photoUrl: event?.photoUrl ?? null,
    screenName: '6-1',
    userType: 'member',
  });
  const handleBack = () => router.push(ROUTES.myEvents);
  return {
    event,
    isFetching: query.isFetching,
    isError: query.isError,
    canRetry: !failure && !isSessionError(query.error),
    leaving: Boolean(failure) || isSessionError(query.error),
    refetch: query.refetch,
    shareUrl,
    shareDisabled: !shareUrl || isSharePending,
    canEdit: Boolean(event && event.status !== 'DONE' && !hasEventEnded(event.eventAt)),
    handleCopyLink,
    handleShare,
    handleBack,
    handleEdit: () => router.push(ROUTES.eventEdit(eventId)),
    handleRsvps: () => router.push(ROUTES.eventRsvps(eventId)),
    handleChecklist: () => router.push(ROUTES.eventChecklist(eventId)),
    handleComplete: () => router.push(ROUTES.myEvents),
  };
};
