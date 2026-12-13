'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import {
  type EventDetail,
  eventDetailQueryKey,
  updateEvent,
  type UpdateEventRequest,
} from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getEditEventFailure, getEditFormValues, getUpdateEventRequest } from './editEventForm';
import { type EventFormValues, getEventFormErrors } from './eventForm';

export const useEditEvent = (event: EventDetail, variant: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  // 편집 도중 상세 캐시가 갱신되어도 사용자가 처음 본 값을 비교 기준으로 유지합니다.
  const [original] = useState(event);
  const originalValues = getEditFormValues(original);
  const [values, setValues] = useState(originalValues);
  const [photo, setPhoto] = useState<File | 'keep' | 'remove'>('keep');
  const submitting = useRef(false);
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const eventId = String(original.eventId);
  const handleBack = () => router.replace(ROUTES.event(eventId));
  // 조회가 다시 실행되어도 저장되지 않도록 API-05는 별도 mutation으로 실행합니다.
  const mutation = useMutation({
    mutationKey: [...eventDetailQueryKey(eventId, variant), 'update'],
    mutationFn: ({ request, file }: { request: UpdateEventRequest; file: File | null }) =>
      updateEvent(eventId, request, file, variant),
    retry: false,
    onSuccess: (updated) => {
      // 상세 응답은 즉시 갱신하고 목록 등 다른 이벤트 캐시는 다음 조회 때 갱신합니다.
      void queryClient.invalidateQueries({ queryKey: ['events'], refetchType: 'none' });
      queryClient.setQueryData(eventDetailQueryKey(eventId, variant), updated);
      if (!active.current) return;
      router.replace(ROUTES.event(eventId));
      if (Date.parse(original.eventAt) !== Date.parse(updated.eventAt)) {
        showToast(
          '행사 일정이 변경되었어요. 기존 리마인드 예약이 있었다면 초기화되었으니 다시 확인해 주세요.',
        );
      }
    },
    onError: (error) => {
      if (!active.current) return;
      const failure = getEditEventFailure(error);
      if (failure) {
        if (failure.message) showToast(failure.message);
        router.replace(failure.destination === 'event' ? ROUTES.event(eventId) : ROUTES.memberHome);
      }
      // 명세에 확정 문구가 없는 오류에는 입력을 보존하고 [다음]으로 재시도합니다.
    },
  });
  const handleSubmit = async () => {
    if (
      submitting.current ||
      Object.values(getEventFormErrors(values, new Date(), originalValues)).some(Boolean)
    )
      return;
    const request = getUpdateEventRequest(values, original, photo === 'remove');
    if (!request) return;
    submitting.current = true;
    try {
      await mutation.mutateAsync({ request, file: typeof photo === 'string' ? null : photo });
    } catch {
      // 오류별 이동·안내는 mutation의 onError가 담당합니다.
    } finally {
      submitting.current = false;
    }
  };
  return {
    values,
    originalValues,
    saving: mutation.isPending,
    handleBack,
    handleSubmit,
    handleChange: (patch: Partial<EventFormValues>) =>
      setValues((current) => ({ ...current, ...patch })),
    hasPhoto: photo === 'keep' ? Boolean(original.photoUrl) : photo !== 'remove',
    handleSelectPhoto: (file: File) => setPhoto(file),
    handleRemovePhoto: () => setPhoto('remove'),
  };
};
