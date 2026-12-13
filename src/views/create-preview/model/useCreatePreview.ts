'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useTransition } from 'react';

import { meQueryKey, useAuth } from '@/entities/user';
import {
  saveCreateEventResult,
  useCreateEventDraft,
  useCreateEventPhoto,
} from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import {
  getMockCreateEventResult,
  getPreviewBackPath,
  getPreviewInvitation,
} from './createPreview';

export const useCreatePreview = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { draft, isRestored } = useCreateEventDraft();
  const { photo } = useCreateEventPhoto();
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [isNavigating, startTransition] = useTransition();
  const invitation = getPreviewInvitation(draft, photo?.url ?? null);
  const hasInvitation = invitation !== null;
  const canComplete = isRestored && hasInvitation && (status === 'member' || status === 'guest');

  useEffect(() => {
    if (!isRestored) return;
    if (!draft.eventType) router.replace(ROUTES.createType);
    else if (!hasInvitation) router.replace(ROUTES.createInfo);
  }, [draft.eventType, hasInvitation, isRestored, router]);

  const handleComplete = () => {
    if (!canComplete || isNavigating) return;
    // 실제 생성 연동에서는 draft.reminder를 API-01 본문에 포함해 초대장과 함께 저장합니다.
    // 여기서는 API-14를 호출하지 않으며, 현재는 생성 결과도 목업입니다.
    const result = getMockCreateEventResult(status === 'member');
    if (!saveCreateEventResult(result)) {
      showToast('완성 정보를 보관하지 못했어요. 브라우저 저장 공간을 확인해주세요.');
      return;
    }
    // 실제 저장 성공이 아니므로 Phase 1에서는 작성 내용을 지우지 않습니다.
    startTransition(() => router.push(ROUTES.createShare));
  };

  return {
    invitation: isRestored ? invitation : null,
    eventType: draft.eventType,
    hasReminder: draft.reminder !== null,
    status,
    isNavigating,
    canComplete: canComplete && !isNavigating,
    handleComplete,
    handleBack: () => router.push(getPreviewBackPath(searchParams.get('from'))),
    handleReminder: () =>
      router.push(
        searchParams.get('from') === 'checklist'
          ? `${ROUTES.createReminder}?from=checklist`
          : ROUTES.createReminder,
      ),
    handleRetryAuth: () => queryClient.refetchQueries({ queryKey: meQueryKey }),
  };
};
