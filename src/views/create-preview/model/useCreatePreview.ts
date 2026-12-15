'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAtom } from 'jotai';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import {
  createEvent,
  type CreateEventRequest,
  type CreateEventResult,
  uploadEventPhoto,
} from '@/entities/event';
import { meQueryKey, useAuth } from '@/entities/user';
import {
  beginCreateEventAttempt,
  clearCreateEventAttempt,
  getCreateEventRequest,
  getCreateEventReturnPath,
  pendingCreateEventResultAtom,
  readCreateEventResult,
  saveCreateEventResult,
  trackCreateEventSuccess,
  useCreateEventDraft,
  useCreateEventPhoto,
} from '@/features/create-event';
import { isApiError, isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getPreviewBackPath, getPreviewInvitation } from './createPreview';

export const useCreatePreview = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const { photo, selectPhoto } = useCreateEventPhoto();
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [isNavigating, startTransition] = useTransition();
  const [pendingResult, setPendingResult] = useAtom(pendingCreateEventResultAtom);
  const invitation = getPreviewInvitation(draft, photo?.url ?? null);
  const hasInvitation = invitation !== null;
  const active = useRef(false);
  const uploadController = useRef<AbortController | null>(null);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      uploadController.current?.abort();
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
    mutationFn: async ({
      request,
    }: {
      request: CreateEventRequest;
      userType: 'member' | 'light';
      usedAi: boolean;
    }) => {
      // API-19 선택 즉시 업로드가 합쳐지기 전까지 생성의 준비·요청은 한 mutation으로 관리합니다.
      if (!photo) return createEvent(request).then((result) => ({ result, submitted: request }));
      const controller = new AbortController();
      uploadController.current = controller;
      const uploaded = await uploadEventPhoto(photo.file, controller.signal).catch(
        (error: unknown) => {
          // 이 단계에서는 API-01을 아직 호출하지 않았으므로 안전하게 다시 시도할 수 있습니다.
          clearCreateEventAttempt();
          throw error;
        },
      );
      if (controller.signal.aborted) {
        clearCreateEventAttempt();
        throw new Error('Upload cancelled');
      }
      updateDraft(uploaded);
      selectPhoto(null);
      const submitted = { ...request, photoKey: uploaded.photoKey };
      return createEvent(submitted).then((result) => ({ result, submitted }));
    },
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
      if (isSessionError(error)) {
        queryClient.setQueryData(meQueryKey, null);
        showToast('로그인이 만료되었어요. 다시 로그인해 주세요.');
        router.push(ROUTES.login);
      } else if (
        isApiError(error) &&
        ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'].includes(error.code ?? '')
      )
        showToast('JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.');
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
