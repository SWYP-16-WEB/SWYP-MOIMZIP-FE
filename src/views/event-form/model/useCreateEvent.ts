'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/entities/user';
import { clearCreateEventLoginEntry, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getCreateFormValues, getDraftPatch } from './createEventForm';
import { type EventFormValues, getEventFormErrors } from './eventForm';
import { useEventPhoto } from './useEventPhoto';

export const useCreateEvent = () => {
  const router = useRouter();
  const auth = useAuth();
  const { draft, isRestored, storageAvailable, updateDraft } = useCreateEventDraft();
  const { showToast } = useToast();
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
    photo.cancel();
    // 3-2를 history에 남기지 않아 브라우저 뒤로가기로도 3-1 ↔ 3-2를 반복하지 않게 합니다.
    router.replace(ROUTES.createType);
  };

  const handleSubmit = () => {
    if (photo.isUploading) return;
    const error = Object.values(getEventFormErrors(values, new Date())).find(Boolean);
    if (error) {
      showToast(error);
      return;
    }
    router.push(draft.eventType ? ROUTES.createOption : ROUTES.createType);
  };

  return {
    values,
    eventType: draft.eventType,
    isRestored,
    storageAvailable,
    canSubmit: isRestored && !photo.isUploading,
    photo,
    handleChange,
    handleBack,
    handleSubmit,
  };
};
