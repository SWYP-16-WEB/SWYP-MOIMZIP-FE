'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { meQueryKey, updateMe, type User } from '@/entities/user';
import { useToast } from '@/shared/ui';

import {
  createUpdateMeRequest,
  getProfileFormError,
  getProfileFormValues,
  hasRequiredProfileValues,
  type ProfileFormField,
  type ProfileFormValues,
} from './profileForm';

export const useProfileEdit = (user: User) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [values, setValues] = useState<ProfileFormValues>(() => getProfileFormValues(user));
  const [invalidField, setInvalidField] = useState<ProfileFormField | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: updateMe,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(meQueryKey, updatedUser);
      // 조회 화면(5-3)에서 들어왔으므로 뒤로 돌아갑니다. replace로 이동하면 기록에 조회 화면이 두 번 쌓입니다.
      router.back();
    },
    onError: () => showToast('저장하지 못했어요. 잠시 후 다시 시도해주세요.'),
  });

  const handleChange = (field: ProfileFormField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (invalidField === field) setInvalidField(null);
  };

  const canSubmit = !isPending && hasRequiredProfileValues(values);

  const handleSubmit = () => {
    if (!canSubmit) return;
    const error = getProfileFormError(values);
    if (error) {
      setInvalidField(error.field);
      showToast(error.message);
      return;
    }
    mutate(createUpdateMeRequest(values));
  };

  return {
    values,
    invalidField,
    isPending,
    canSubmit,
    handleChange,
    handleSubmit,
    handleBack: () => router.back(),
  };
};
