'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAtom } from 'jotai';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import { createEvent, type CreateEventRequest, type CreateEventResult } from '@/entities/event';
import { meQueryKey, useAuth } from '@/entities/user';
import {
  beginCreateEventAttempt,
  clearCreateEventAttempt,
  getCreateEventRequest,
  getCreateEventReturnPath,
  markSettlementReminderEntry,
  pendingCreateEventResultAtom,
  readCreateEventResult,
  saveCreateEventResult,
  trackCreateEventSuccess,
  useCreateEventDraft,
} from '@/features/create-event';
import { isApiError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getCreateEventFailure, getPreviewBackPath, getPreviewInvitation } from './createPreview';

export const useCreatePreview = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [isNavigating, startTransition] = useTransition();
  const [pendingResult, setPendingResult] = useAtom(pendingCreateEventResultAtom);
  const invitation = getPreviewInvitation(draft);
  const hasInvitation = invitation !== null;
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isRestored) return;
    if (!draft.eventType) router.replace(ROUTES.createType);
    else if (!hasInvitation) router.replace(ROUTES.createInfo);
  }, [draft.eventType, hasInvitation, isRestored, router]);

  const goToShare = () => startTransition(() => router.replace(ROUTES.createShare));
  const preserveResult = (result: CreateEventResult) => {
    if (!saveCreateEventResult(result))
      showToast('완성 정보를 보관하지 못했어요. 브라우저 저장 공간을 확인해주세요.');
    // 저장소가 막혀도 루트 atom의 응답으로 관리 코드를 확인·복사할 수 있습니다.
    if (active.current) goToShare();
  };
  const mutation = useMutation({
    // 사진은 3-2에서 이미 업로드했으므로 초안의 photoKey만 전송합니다.
    mutationFn: ({
      request,
    }: {
      request: CreateEventRequest;
      userType: 'member' | 'light';
      usedAi: boolean;
    }) => createEvent(request).then((result) => ({ result, submitted: request })),
    onSuccess: ({ result, submitted }, { usedAi, userType }) => {
      setPendingResult(result);
      trackCreateEventSuccess({ ...submitted, usedAi, userType });
      void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
      preserveResult(result);
    },
    onError: (error) => {
      // 서버가 명시적으로 거절한 요청만 다시 제출할 수 있습니다. 응답이 없으면 생성 여부가 불명확합니다.
      if (isApiError(error) && error.code && error.status && error.status < 500)
        clearCreateEventAttempt();
      const failure = getCreateEventFailure(error);
      if (failure?.type === 'session') {
        queryClient.setQueryData(meQueryKey, null);
        showToast('로그인이 만료되었어요. 다시 로그인해 주세요.');
        router.push(ROUTES.login);
      } else if (failure?.type === 'field') {
        if (failure.clearPhoto) updateDraft({ photoKey: null, photoUrl: null });
        showToast(failure.message);
        const failurePath = {
          info: ROUTES.createInfo,
          infoOptional: ROUTES.createInfoOptional,
          reminder: getCreateEventReturnPath(ROUTES.createReminder, searchParams.get('from')),
          settlementReminder: ROUTES.createSettlementReminder,
        }[failure.destination];
        if (failure.destination === 'settlementReminder') markSettlementReminderEntry();
        router.push(failurePath);
      }
    },
    retry: false,
    gcTime: 0,
  });
  const [blocked, setBlocked] = useState(false);
  const isSubmitting = mutation.isPending || isNavigating;
  const canComplete =
    isRestored && hasInvitation && !isSubmitting && (status === 'member' || status === 'guest');
  const handleComplete = () => {
    if (!canComplete) return;
    const result = pendingResult ?? readCreateEventResult();
    if (result) {
      setPendingResult(result);
      preserveResult(result);
      return;
    }
    if (draft.reminder && !draft.reminder.reminderAt) {
      router.push(getCreateEventReturnPath(ROUTES.createReminder, searchParams.get('from')));
      return;
    }
    const request = getCreateEventRequest(draft, status === 'member');
    if (!request) return;
    // 동기 가드가 같은 렌더 안의 연속 클릭과 새로고침 후 재생성을 함께 막습니다.
    if (!beginCreateEventAttempt()) {
      setBlocked(true);
      return;
    }
    setBlocked(false);
    mutation.mutate({
      request,
      userType: status === 'member' ? 'member' : 'light',
      usedAi: draft.usedAi === true,
    });
  };
  const fieldErrors =
    isApiError(mutation.error) && mutation.error.code === 'VALIDATION_FAILED'
      ? mutation.error.errors
      : [];

  return {
    invitation: isRestored ? invitation : null,
    eventType: draft.eventType,
    hasReminder: Boolean(draft.reminder?.reminderAt),
    status,
    fieldErrors: Array.from(
      new Map(
        fieldErrors.map((error) => [JSON.stringify([error.field, error.message]), error]),
      ).values(),
    ),
    failed: mutation.isError || blocked,
    isSubmitting,
    canComplete,
    handleComplete,
    handleBack: () => router.push(getPreviewBackPath(searchParams.get('from'))),
    handleReminder: () =>
      router.push(getCreateEventReturnPath(ROUTES.createReminder, searchParams.get('from'))),
    handleRetryAuth: () => queryClient.refetchQueries({ queryKey: meQueryKey }),
  };
};
