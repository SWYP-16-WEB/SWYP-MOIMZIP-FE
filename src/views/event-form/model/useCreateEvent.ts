'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { hasSettlementDetail } from '@/entities/event';
import { useAuth } from '@/entities/user';
import { clearCreateEventLoginEntry, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getCreateFormValues, getDraftPatch } from './createEventForm';
import { type EventFormValues, getEventFormErrors } from './eventForm';
import { getErrorStep } from './eventFormSteps';
import { useEventFormStep } from './useEventFormStep';
import { useEventPhoto } from './useEventPhoto';

export const useCreateEvent = () => {
  const router = useRouter();
  const auth = useAuth();
  const { draft, isRestored, storageAvailable, updateDraft } = useCreateEventDraft();
  const { showToast } = useToast();
  const { step, goToStep } = useEventFormStep();
  const photo = useEventPhoto({
    hasPhoto: Boolean(draft.photoUrl),
    onUploaded: updateDraft,
    onRemove: () => updateDraft({ photoKey: null, photoUrl: null }),
  });
  const values = getCreateFormValues(draft);

  useEffect(() => {
    clearCreateEventLoginEntry();
  }, []);

  useEffect(() => {
    if (
      !isRestored ||
      !storageAvailable ||
      draft.settlementInfo !== null ||
      auth.status !== 'member' ||
      !auth.user.settlementInfo
    )
      return;
    // 복원된 초안과 사용자가 직접 비운 문자열은 회원 정보로 덮어쓰지 않습니다.
    const settlementInfo = auth.user.settlementInfo;
    updateDraft((current) => (current.settlementInfo === null ? { settlementInfo } : {}));
  }, [auth, draft.settlementInfo, isRestored, storageAvailable, updateDraft]);

  const handleChange = (patch: Partial<EventFormValues>) => updateDraft(getDraftPatch(patch));

  const handleBack = () => {
    if (step === 2) {
      goToStep(1);
      return;
    }
    photo.cancel();
    // 3-2를 history에 남기지 않아 브라우저 뒤로가기로도 3-1 ↔ 3-2를 반복하지 않게 합니다.
    router.replace(ROUTES.createType);
  };

  const handleSubmit = () => {
    if (photo.isUploading) return;
    const errors = getEventFormErrors(values, new Date());
    const errorStep = getErrorStep(errors);
    // 2단계 주소로 바로 들어오거나 입력하는 사이 시각이 지났으면, 1단계로 돌아가 고치게 합니다.
    if (errorStep !== null && errorStep <= step) {
      showToast(Object.values(errors).find(Boolean) ?? '');
      goToStep(errorStep);
      return;
    }
    if (step === 1) {
      goToStep(2);
      return;
    }
    router.push(draft.eventType ? ROUTES.createOption : ROUTES.createType);
  };

  return {
    step,
    values,
    eventType: draft.eventType,
    isRestored,
    storageAvailable,
    canSubmit: isRestored && !photo.isUploading,
    photo,
    // 정산 리마인드 API가 회원 전용이라 비회원에게는 버튼을 보여 주지 않습니다.
    showSettlementReminder: auth.status === 'member',
    canSetSettlementReminder: isRestored && !photo.isUploading && hasSettlementDetail(draft),
    handleSettlementReminder: () => router.push(ROUTES.createSettlementReminder),
    handleChange,
    handleBack,
    handleSubmit,
  };
};
