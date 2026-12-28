'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import {
  type EventDetail,
  eventDetailQueryKey,
  invitationQueryKey,
  updateEvent,
  type UpdateEventRequest,
  type UploadedEventPhoto,
} from '@/entities/event';
import { isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import {
  getEditEventFailure,
  getEditFieldFailure,
  getEditFormValues,
  getUpdateEventRequest,
} from './editEventForm';
import { type EventFormValues, getEventFormErrors } from './eventForm';
import { getErrorStep, hasStepField } from './eventFormSteps';
import { useEventFormStep } from './useEventFormStep';
import { useEventPhoto } from './useEventPhoto';

export const useEditEvent = (event: EventDetail, onLeave: () => void) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // 편집 도중 상세 캐시가 갱신되어도 사용자가 처음 본 값을 비교 기준으로 유지합니다.
  const [original] = useState(event);
  const originalValues = getEditFormValues(original);
  const [values, setValues] = useState(originalValues);
  const [photo, setPhoto] = useState<UploadedEventPhoto | 'keep' | 'remove'>('keep');
  const [leaveOpen, setLeaveOpen] = useState(false);
  // 서버 VALIDATION_FAILED로 거부된 입력칸. 값을 고치면 지웁니다.
  const [invalidFields, setInvalidFields] = useState<(keyof EventFormValues)[]>([]);
  const eventId = String(original.eventId);
  const { step, goToStep, leaveForm } = useEventFormStep({
    1: ROUTES.eventEdit(eventId),
    2: ROUTES.eventEditOptional(eventId),
  });
  const hasChanges =
    photo !== 'keep' ||
    Object.keys(originalValues).some(
      (key) =>
        values[key as keyof EventFormValues] !== originalValues[key as keyof EventFormValues],
    );
  const photoAction = useEventPhoto({
    hasPhoto: photo === 'keep' ? Boolean(original.photoUrl) : photo !== 'remove',
    onUploaded: setPhoto,
    onRemove: () => setPhoto('remove'),
  });
  const leave = () => {
    photoAction.cancel();
    leaveForm(ROUTES.event(eventId));
    onLeave();
  };
  const handleBack = () => {
    if (step === 2) goToStep(1);
    else if (hasChanges) setLeaveOpen(true);
    else leave();
  };
  const handleCancelLeave = () => setLeaveOpen(false);
  const handleConfirmLeave = () => {
    setLeaveOpen(false);
    leave();
  };
  const handleChange = (patch: Partial<EventFormValues>) => {
    setInvalidFields((current) => current.filter((field) => !(field in patch)));
    setValues((current) => ({ ...current, ...patch }));
  };
  // 조회가 다시 실행되어도 저장되지 않도록 API-05는 별도 mutation으로 실행합니다.
  const mutation = useMutation({
    mutationKey: [...eventDetailQueryKey(eventId), 'update'],
    mutationFn: (request: UpdateEventRequest) => updateEvent(eventId, request),
    onSuccess: (updated) => {
      // 상세 응답은 즉시 갱신하고, 목록·공개 초대장(2-1) 캐시는 다음 조회 때 다시 불러옵니다.
      void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
      void queryClient.invalidateQueries({
        queryKey: invitationQueryKey(updated.shareCode),
        refetchType: 'none',
      });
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
    // 세션 만료(401)는 공통 처리가 me 캐시를 비우고 MemberGuard가 로그인 화면으로 보냅니다.
    if (isSessionError(error)) return;
    const failure = getEditEventFailure(error);
    if (failure) {
      // 종료·삭제·권한 변경을 6-1이 다시 조회해 반영하도록 상세 캐시를 무효화합니다.
      void queryClient.invalidateQueries({
        queryKey: eventDetailQueryKey(eventId),
        refetchType: 'none',
      });
      if (failure.message) showToast(failure.message);
      leaveForm(failure.destination === 'event' ? ROUTES.event(eventId) : ROUTES.memberHome);
      return;
    }
    const fieldFailure = getEditFieldFailure(error);
    if (fieldFailure) {
      setInvalidFields(fieldFailure.fields);
      if (fieldFailure.resetPhoto) setPhoto('keep');
      // 고칠 입력칸(사진은 제목 칸)이 있는 단계를 보여 줍니다.
      if (fieldFailure.resetPhoto || hasStepField(1, fieldFailure.fields)) goToStep(1);
      showToast(fieldFailure.message);
      return;
    }
    showToast('저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
  };
  const handleSubmit = () => {
    if (mutation.isPending || photoAction.isUploading) return;
    const errorStep = getErrorStep(getEventFormErrors(values, new Date(), originalValues));
    if (errorStep !== null && errorStep <= step) {
      goToStep(errorStep);
      return;
    }
    if (step === 1) {
      goToStep(2);
      return;
    }
    const request = getUpdateEventRequest(values, original, photo === 'remove');
    if (!request) return;
    setInvalidFields([]);
    mutation.mutate(
      { ...request, photoKey: typeof photo === 'string' ? request.photoKey : photo.photoKey },
      { onSuccess: handleSaveSuccess, onError: handleSaveError },
    );
  };
  return {
    step,
    values,
    originalValues,
    invalidFields,
    saving: mutation.isPending,
    canSubmit: !mutation.isPending && !photoAction.isUploading,
    photo: photoAction,
    handleBack,
    handleSubmit,
    handleChange,
    leaveOpen,
    handleCancelLeave,
    handleConfirmLeave,
  };
};
