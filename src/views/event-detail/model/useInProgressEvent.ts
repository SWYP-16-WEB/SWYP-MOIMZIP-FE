'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useSyncExternalStore } from 'react';

import { useShareInvitation } from '@/features/share-invitation';
import { ROUTES } from '@/shared/config/routes';

import { getMockEventDetail } from './mockEventDetail';

const subscribeNothing = () => () => {};
const getOrigin = () => window.location.origin;
// 서버 렌더링에서는 접속 주소를 알 수 없어 링크를 비워 두고, 브라우저에서 채웁니다.
const getServerOrigin = () => '';

export const useEventDetail = (eventId: string) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const event = getMockEventDetail(searchParams.get('mock'));
  const origin = useSyncExternalStore(subscribeNothing, getOrigin, getServerOrigin);
  // 공유 링크에는 공개 코드(shareCode)만 넣습니다.
  const shareUrl = origin
    ? new URL(ROUTES.invitation(encodeURIComponent(event.shareCode)), origin).href
    : '';
  const {
    isPending: isSharePending,
    handleCopyLink,
    handleShare,
  } = useShareInvitation({
    url: shareUrl,
    title: event.title,
    photoUrl: event.photoUrl,
    screenName: '6-1',
    userType: 'member',
  });

  const handleBack = () => router.push(ROUTES.myEvents);
  const handleEdit = () => router.push(ROUTES.eventEdit(eventId));
  const handleRsvps = () => router.push(ROUTES.eventRsvps(eventId));
  const handleChecklist = () => router.push(ROUTES.eventChecklist(eventId));
  const handleComplete = () => router.push(ROUTES.myEvents);

  return {
    event,
    shareUrl,
    // 링크를 만들기 전(서버 렌더링)이나 복사·공유가 진행 중일 때는 두 버튼을 막습니다.
    shareDisabled: !shareUrl || isSharePending,
    handleCopyLink,
    handleShare,
    handleBack,
    handleEdit,
    handleRsvps,
    handleChecklist,
    handleComplete,
  };
};
