'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import { uploadCreationPhoto } from '@/entities/event';
import { meQueryKey, useAuth } from '@/entities/user';
import {
  createEvent,
  getCreateEventRequest,
  getCreateEventReturnPath,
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
  const [fieldErrors, setFieldErrors] = useState<{ field: string; message: string }[]>([]);
  const lock = useRef(false);
  const [preparing, setPreparing] = useState(false);
  const [failed, setFailed] = useState(false);
  const invitation = getPreviewInvitation(draft, photo?.url ?? null);
  const hasInvitation = invitation !== null;
  const canComplete = isRestored && hasInvitation && (status === 'member' || status === 'guest');

  useEffect(() => {
    if (!isRestored) return;
    if (!draft.eventType) router.replace(ROUTES.createType);
    else if (!hasInvitation) router.replace(ROUTES.createInfo);
  }, [draft.eventType, hasInvitation, isRestored, router]);

  // 생성 성공 후 저장소 보관만 실패했다면 같은 응답을 사용해 중복 생성을 막습니다.
  const mutation = useMutation({
    mutationFn: ({
      request,
      usedAi,
      userType,
    }: {
      request: NonNullable<ReturnType<typeof getCreateEventRequest>>;
      usedAi: boolean;
      userType: 'member' | 'light';
    }) =>
      createEvent(request).then((result) => {
        trackCreateEventSuccess({ ...request, usedAi, userType });
        void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
        return result;
      }),
    retry: false,
    gcTime: 0,
  });

  const handleComplete = async () => {
    if (!canComplete || isNavigating || lock.current) return;
    lock.current = true;
    setPreparing(true);
    setFailed(false);
    setFieldErrors([]);
    try {
      let result = mutation.data;
      if (!result) {
        let submitted = draft;
        if (photo) {
          const uploaded = await uploadCreationPhoto(photo.file);
          submitted = { ...draft, ...uploaded };
          updateDraft(uploaded);
          selectPhoto(null);
        }
        const request = getCreateEventRequest(submitted, status === 'member');
        if (!request) {
          setFailed(true);
          return;
        }
        result = await mutation.mutateAsync({
          request,
          userType: status === 'member' ? 'member' : 'light',
          usedAi: submitted.usedAi === true,
        });
      }
      if (!saveCreateEventResult(result)) {
        setFailed(true);
        showToast('완성 정보를 보관하지 못했어요. 브라우저 저장 공간을 확인해주세요.');
        return;
      }
      startTransition(() => router.replace(ROUTES.createShare));
    } catch (error) {
      if (isSessionError(error)) {
        queryClient.setQueryData(meQueryKey, null);
        showToast('로그인이 만료되었어요. 다시 로그인해 주세요.');
        router.push(ROUTES.login);
      } else if (isApiError(error) && error.code === 'VALIDATION_FAILED') {
        setFieldErrors(error.errors);
      } else if (
        isApiError(error) &&
        ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'].includes(error.code ?? '')
      ) {
        showToast('JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.');
      }
      // 확정되지 않은 오류 안내 문구는 추가하지 않고 재시도 가능한 오류 상태로 표시합니다.
      setFailed(true);
    } finally {
      lock.current = false;
      setPreparing(false);
    }
  };
  const busy = preparing || mutation.isPending || isNavigating;

  return {
    invitation: isRestored ? invitation : null,
    eventType: draft.eventType,
    hasReminder: draft.reminder !== null,
    status,
    fieldErrors,
    failed,
    isNavigating: busy,
    canComplete: canComplete && !busy,
    handleComplete: () => void handleComplete(),
    handleBack: () => router.push(getPreviewBackPath(searchParams.get('from'))),
    handleReminder: () =>
      router.push(getCreateEventReturnPath(ROUTES.createReminder, searchParams.get('from'))),
    handleRetryAuth: () => queryClient.refetchQueries({ queryKey: meQueryKey }),
  };
};
