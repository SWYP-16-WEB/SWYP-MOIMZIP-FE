'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useSetAtom } from 'jotai';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useTransition } from 'react';

import { getHomePath, meQueryKey, useAuth } from '@/entities/user';
import {
  clearCreateEventAttempt,
  clearCreateEventResult,
  pendingCreateEventResultAtom,
  useCreateEventDraft,
  useCreateEventResult,
} from '@/features/create-event';
import { useShareInvitation } from '@/features/share-invitation';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getInvitationShareUrl, getShareInvitation } from './createShare';
import { getMockCreateShareResult, getMockShareInvitation } from './mockCreateShare';

export const useCreateShare = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const { draft, isRestored, clearDraft } = useCreateEventDraft();
  const setPendingResult = useSetAtom(pendingCreateEventResultAtom);
  const { showToast } = useToast();
  const [isNavigating, startTransition] = useTransition();
  const handleClearError = useCallback(() => {
    showToast('완성 정보를 정리하지 못했어요. 공유 화면에서 다시 시도해주세요.');
  }, [showToast]);
  const isPreview = process.env.NODE_ENV === 'development' && searchParams.get('preview') === '1';
  const {
    result: savedResult,
    status: resultStatus,
    retry: handleRetryResult,
  } = useCreateEventResult({
    enabled: !isPreview,
    clearOnUnmount: true,
    onClearError: handleClearError,
    onCleared: clearDraft,
  });
  const result = isPreview ? getMockCreateShareResult(status === 'member') : savedResult;
  const invitation = isPreview
    ? getMockShareInvitation(searchParams.get('photo') === '1')
    : getShareInvitation(draft);
  const url =
    result && resultStatus !== 'loading'
      ? getInvitationShareUrl(result.shareCode, window.location.origin)
      : '';
  const { isPending, handleCopyLink, handleCopyHostCode, handleShare } = useShareInvitation({
    url,
    title: invitation?.title ?? '모임 초대장',
    photoUrl: invitation?.photoUrl,
    screenName: '4-1',
    userType: status === 'member' ? 'member' : status === 'guest' ? 'light' : undefined,
    hostCode: result?.hostCode,
  });
  const disabled = isNavigating || isPending;
  const canComplete = !disabled && Boolean(result) && (status === 'member' || status === 'guest');

  const handleComplete = () => {
    if (!canComplete || !result) return;
    if (!isPreview && !clearCreateEventResult(result)) {
      showToast('완성 정보를 정리하지 못했어요. 다시 시도해주세요.');
      return;
    }
    if (!isPreview) {
      if (!clearDraft()) {
        showToast('완성 정보를 정리하지 못했어요. 다시 시도해주세요.');
        return;
      }
      clearCreateEventAttempt();
      setPendingResult(null);
    }
    startTransition(() => router.replace(getHomePath(status)));
  };
  const handleRecover = () => router.replace(ROUTES.createPreview);
  const handleRetryAuth = () => {
    void queryClient.refetchQueries({ queryKey: meQueryKey });
  };

  return {
    result,
    invitation,
    url,
    isLoading: resultStatus === 'loading' || !isRestored || status === 'loading',
    showResultError: resultStatus === 'unavailable',
    showAuthError: status === 'error',
    canComplete,
    disabled,
    handleCopyLink,
    handleCopyHostCode,
    handleShare,
    handleRetryResult,
    handleComplete,
    handleRecover,
    handleRetryAuth,
  };
};
