'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useEffect, useState, useTransition } from 'react';

import { meQueryKey, useAuth } from '@/entities/user';
import {
  clearCreateEventLoginEntry,
  prepareCreateEventLogin,
  useCreateEventDraft,
} from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { type CreateOption, getCreateOptionPath } from './createOption';

export const useCreateOption = () => {
  const [option, setOption] = useState<CreateOption | null>(null);
  const [isNavigating, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const { draft, isRestored } = useCreateEventDraft();
  const { showToast } = useToast();
  const path = getCreateOptionPath(option, status);
  const hasDraft = isRestored && draft.eventType !== null;

  useEffect(() => {
    if (isRestored && !draft.eventType) router.replace(ROUTES.createType);
  }, [draft.eventType, isRestored, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasDraft || !path || isNavigating) return;
    if (path === ROUTES.login && !prepareCreateEventLogin(draft)) {
      showToast('작성 내용을 저장하지 못했어요. 브라우저 저장 공간을 확인한 후 다시 시도해주세요.');
      return;
    }
    // 로그인에서 돌아와 다른 옵션을 고르면 이전 복귀 의도를 남기지 않습니다.
    if (path !== ROUTES.login) clearCreateEventLoginEntry();
    startTransition(() => router.push(path));
  };

  return {
    option,
    status,
    disabled: !hasDraft || isNavigating,
    canContinue: hasDraft && Boolean(path) && !isNavigating,
    handleSelect: (next: CreateOption) => setOption(next),
    handleSubmit,
    handleBack: () => router.push(ROUTES.createInfo),
    handleRetryAuth: () => queryClient.refetchQueries({ queryKey: meQueryKey }),
  };
};
