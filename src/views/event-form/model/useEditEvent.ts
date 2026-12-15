'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import {
  type EventDetail,
  eventDetailQueryKey,
  invitationQueryKey,
  updateEvent,
  type UpdateEventRequest,
  type UploadedEventPhoto,
} from '@/entities/event';
import { isApiError, isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import {
  getEditEventFailure,
  getEditFormValues,
  getEditInvalidFields,
  getUpdateEventRequest,
} from './editEventForm';
import { type EventFormValues, getEventFormErrors } from './eventForm';
import { useEventPhotoUpload } from './useEventPhotoUpload';

export const useEditEvent = (event: EventDetail) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // 재조회 중에도 편집을 시작한 값을 변경 비교 기준으로 유지합니다.
  const [original] = useState(event);
  const originalValues = getEditFormValues(original);
  const [values, setValues] = useState(originalValues);
  const [photo, setPhoto] = useState<UploadedEventPhoto | 'keep' | 'remove'>('keep');
  const photoUpload = useEventPhotoUpload();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [hasSubmitError, setHasSubmitError] = useState(false);
  const [invalidFields, setInvalidFields] = useState<(keyof EventFormValues)[]>([]);
  const pending = useRef(false);
  const eventId = String(original.eventId);
  const hasChanges =
    photo !== 'keep' ||
    Object.keys(originalValues).some(
      (key) =>
        values[key as keyof EventFormValues] !== originalValues[key as keyof EventFormValues],
    );
  const hasPhoto = photo === 'keep' ? Boolean(original.photoUrl) : photo !== 'remove';
  const leave = () => {
    photoUpload.cancel();
    router.replace(ROUTES.event(eventId));
  };
  const handleBack = () => {
    if (pending.current) return;
    if (hasChanges) setLeaveOpen(true);
    else leave();
  };
  const handleCancelLeave = () => setLeaveOpen(false);
  const handleConfirmLeave = () => {
    setLeaveOpen(false);
    leave();
  };
  const clearErrors = () => {
    setHasSubmitError(false);
    setInvalidFields([]);
  };
  const handleChange = (patch: Partial<EventFormValues>) => {
    if (pending.current) return;
    clearErrors();
    setValues((current) => ({ ...current, ...patch }));
  };
  const handleSelectPhoto = async (file: File) => {
    if (pending.current) return false;
    const uploaded = await photoUpload.upload(file);
    if (!uploaded) return false;
    clearErrors();
    setPhoto(uploaded);
    return true;
  };
  const handleRemovePhoto = () => {
    if (pending.current) return;
    photoUpload.reset();
    clearErrors();
    setPhoto('remove');
  };
  const mutation = useMutation({
    mutationKey: [...eventDetailQueryKey(eventId), 'update'],
    mutationFn: (request: UpdateEventRequest) => updateEvent(eventId, request),
    retry: false,
    onMutate: () => ({
      query: queryClient
        .getQueryCache()
        .find({ queryKey: eventDetailQueryKey(eventId), exact: true }),
    }),
    onSuccess: async (updated, _request, context) => {
      const isCurrentQuery = () =>
        context?.query &&
        queryClient
          .getQueryCache()
          .find({ queryKey: eventDetailQueryKey(eventId), exact: true }) === context.query;
      if (!isCurrentQuery()) return;
      await queryClient.cancelQueries({ queryKey: ['events'] });
      void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
      void queryClient.invalidateQueries({
        queryKey: invitationQueryKey(updated.shareCode),
        refetchType: 'none',
      });
      // 삭제된 캐시를 늦은 저장 응답으로 복구하지 않습니다.
      if (isCurrentQuery()) queryClient.setQueryData(eventDetailQueryKey(eventId), updated);
    },
  });
  const handleSaveSuccess = (updated: EventDetail) => {
    leave();
    if (Date.parse(original.eventAt) !== Date.parse(updated.eventAt))
      showToast(
        '행사 일정이 변경되었어요. 기존 리마인드 예약이 있었다면 초기화되었으니 다시 확인해 주세요.',
      );
  };
  const handleSaveError = (error: unknown) => {
    if (isSessionError(error)) return;
    const failure = getEditEventFailure(error);
    if (failure) {
      void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
      if (failure.message) showToast(failure.message);
      photoUpload.cancel();
      router.replace(failure.destination === 'event' ? ROUTES.event(eventId) : ROUTES.memberHome);
      return;
    }
    setHasSubmitError(true);
    if (isApiError(error) && error.code === 'VALIDATION_FAILED') {
      setInvalidFields(getEditInvalidFields(error.errors));
    }
    if (isApiError(error) && ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'].includes(error.code ?? ''))
      showToast('JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.');
  };
  const handleSubmit = () => {
    if (
      pending.current ||
      photoUpload.isPending ||
      Object.values(getEventFormErrors(values, new Date(), originalValues)).some(Boolean)
    )
      return;
    const request = getUpdateEventRequest(values, original, photo === 'remove');
    if (!request) return;
    clearErrors();
    pending.current = true;
    mutation.mutate(
      { ...request, photoKey: typeof photo === 'string' ? request.photoKey : photo.photoKey },
      {
        onSuccess: handleSaveSuccess,
        onError: handleSaveError,
        onSettled: () => {
          pending.current = false;
        },
      },
    );
  };
  return {
    values,
    originalValues,
    saving: mutation.isPending,
    uploadingPhoto: photoUpload.isPending,
    photoUploadFailed: photoUpload.isError,
    hasSubmitError,
    invalidFields,
    handleBack,
    handleSubmit,
    handleChange,
    hasPhoto,
    handleSelectPhoto,
    handleRemovePhoto,
    leaveOpen,
    handleCancelLeave,
    handleConfirmLeave,
  };
};
