'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  type EventDetail,
  eventDetailQueryKey,
  updateEvent,
  type UpdateEventRequest,
  type UploadedEventPhoto,
} from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getEditEventFailure, getEditFormValues, getUpdateEventRequest } from './editEventForm';
import { type EventFormValues, getEventFormErrors } from './eventForm';
import { useEventPhotoUpload } from './useEventPhotoUpload';

export const useEditEvent = (event: EventDetail) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // 편집 도중 상세 캐시가 갱신되어도 사용자가 처음 본 값을 비교 기준으로 유지합니다.
  const [original] = useState(event);
  const originalValues = getEditFormValues(original);
  const [values, setValues] = useState(originalValues);
  const [photo, setPhoto] = useState<UploadedEventPhoto | 'keep' | 'remove'>('keep');
  const photoUpload = useEventPhotoUpload();
  const [leaveOpen, setLeaveOpen] = useState(false);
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
  const handleBack = () => (hasChanges ? setLeaveOpen(true) : leave());
  const handleCancelLeave = () => setLeaveOpen(false);
  const handleConfirmLeave = () => {
    setLeaveOpen(false);
    leave();
  };
  const handleChange = (patch: Partial<EventFormValues>) =>
    setValues((current) => ({ ...current, ...patch }));
  const handleSelectPhoto = async (file: File) => {
    const uploaded = await photoUpload.upload(file);
    if (!uploaded) return false;
    setPhoto(uploaded);
    return true;
  };
  const handleRemovePhoto = () => {
    photoUpload.reset();
    setPhoto('remove');
  };
  // 조회가 다시 실행되어도 저장되지 않도록 API-05는 별도 mutation으로 실행합니다.
  const mutation = useMutation({
    mutationKey: [...eventDetailQueryKey(eventId), 'update'],
    mutationFn: (request: UpdateEventRequest) => updateEvent(eventId, request),
    retry: false,
    onSuccess: (updated) => {
      // 상세 응답은 즉시 갱신하고 목록 등 다른 이벤트 캐시는 다음 조회 때 갱신합니다.
      void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
      queryClient.setQueryData(eventDetailQueryKey(eventId), updated);
    },
  });
  const handleSaveSuccess = (updated: EventDetail) => {
    leave();
    if (Date.parse(original.eventAt) !== Date.parse(updated.eventAt)) {
      showToast(
        '행사 일정이 변경되었어요. 기존 리마인드 예약이 있었다면 초기화되었으니 다시 확인해 주세요.',
      );
    }
  };
  const handleSaveError = (error: unknown) => {
    const failure = getEditEventFailure(error);
    if (failure) {
      if (failure.message) showToast(failure.message);
      router.replace(failure.destination === 'event' ? ROUTES.event(eventId) : ROUTES.memberHome);
      return;
    }
    showToast('저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
  };
  const handleSubmit = () => {
    if (
      mutation.isPending ||
      photoUpload.isPending ||
      Object.values(getEventFormErrors(values, new Date(), originalValues)).some(Boolean)
    )
      return;
    const request = getUpdateEventRequest(values, original, photo === 'remove');
    if (!request) return;
    mutation.mutate(
      { ...request, photoKey: typeof photo === 'string' ? request.photoKey : photo.photoKey },
      { onSuccess: handleSaveSuccess, onError: handleSaveError },
    );
  };
  return {
    values,
    originalValues,
    saving: mutation.isPending,
    uploadingPhoto: photoUpload.isPending,
    photoUploadFailed: photoUpload.isError,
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
