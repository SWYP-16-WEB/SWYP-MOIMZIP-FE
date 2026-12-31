'use client';

import { useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';

import type { EventDetail } from '@/entities/event';
import { useShareInvitation } from '@/features/share-invitation';
import { ROUTES } from '@/shared/config/routes';

const subscribeNothing = () => () => {};
const getOrigin = () => window.location.origin;
// 서버 렌더링에서는 접속 주소를 알 수 없어 링크를 비워 두고, 브라우저에서 채웁니다.
const getServerOrigin = () => '';

// 6-1 나의 초대장의 링크 공유·이동 동작
export const useInProgressEvent = (event: EventDetail) => {
  const router = useRouter();
  const eventId = String(event.eventId);
  const origin = useSyncExternalStore(subscribeNothing, getOrigin, getServerOrigin);
  // 공유 링크에는 공개 코드(shareCode)만 넣습니다.
  const shareUrl = origin
    ? new URL(ROUTES.invitation(encodeURIComponent(event.shareCode)), origin).href
    : '';
  const { isPending: isSharePending, handleShare } = useShareInvitation({
    url: shareUrl,
    title: event.title,
    photoUrl: event.photoUrl,
    // 4-1과 같이 OS 기본 공유 화면을 열고, 지원하지 않으면 링크를 복사합니다. (BUG-027)
    shareTarget: 'native',
    screenName: '6-1',
    userType: 'member',
  });

  const handleBack = () => router.push(ROUTES.myEvents);
  const handleEdit = () => router.push(ROUTES.eventEdit(eventId));
  const handleRsvps = () => router.push(ROUTES.eventRsvps(eventId));
  const handleChecklist = () => router.push(ROUTES.eventChecklist(eventId));
  const handleComplete = () => router.push(ROUTES.myEvents);

  return {
    // 링크를 만들기 전(서버 렌더링)이나 복사·공유가 진행 중일 때는 두 버튼을 막습니다.
    shareDisabled: !shareUrl || isSharePending,
    handleShare,
    handleBack,
    handleEdit,
    handleRsvps,
    handleChecklist,
    handleComplete,
  };
};
