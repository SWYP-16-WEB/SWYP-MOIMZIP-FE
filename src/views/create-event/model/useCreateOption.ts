'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useEffect, useState, useTransition } from 'react';

import { meQueryKey, useAuth } from '@/entities/user';
import { clearCreateEventLoginEntry, useCreateEventDraft } from '@/features/create-event';
import { trackEvent } from '@/shared/analytics';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { type CreateOption, getCreateOptionPath } from './createOption';

export const useCreateOption = () => {
  const [option, setOption] = useState<CreateOption | null>(null);
  const [isNavigating, startTransition] = useTransition();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const { draft, isRestored, prepareLogin } = useCreateEventDraft();
  const { showToast } = useToast();
  const path = getCreateOptionPath(option, status);
  const hasDraft = isRestored && draft.eventType !== null;
  const disabled = !hasDraft || isNavigating;
  const canContinue = !disabled && Boolean(path);
  const showAuthError = status === 'error' && option === 'preparation';

  useEffect(() => {
    clearCreateEventLoginEntry();
  }, []);

  useEffect(() => {
    if (isRestored && !draft.eventType) router.replace(ROUTES.createType);
  }, [draft.eventType, isRestored, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canContinue || !path) return;
    const userType = status === 'member' ? 'member' : status === 'guest' ? 'light' : null;
    if (option && userType) {
      trackEvent('select_prep_option', {
        option_type: option === 'preparation' ? 'with_ai' : 'invite_only',
        user_type: userType,
      });
    }
    const needsLogin = path === ROUTES.login;
    if (needsLogin) {
      if (!prepareLogin()) {
        showToast(
          '작성 내용을 저장하지 못했어요. 브라우저 저장 공간을 확인한 후 다시 시도해주세요.',
        );
        return;
      }
    } else {
      // 로그인에서 돌아와 다른 옵션을 고르면 이전 복귀 의도를 남기지 않습니다.
      clearCreateEventLoginEntry();
    }
    startTransition(() => router.push(path));
  };

  const handleSelect = (next: CreateOption) => setOption(next);
  const handleBack = () => {
    clearCreateEventLoginEntry();
    router.push(ROUTES.createInfoOptional);
  };
  const handleRetryAuth = () => {
    void queryClient.refetchQueries({ queryKey: meQueryKey });
  };

  return {
    option,
    showAuthError,
    disabled,
    canContinue,
    handleSelect,
    handleSubmit,
    handleBack,
    handleRetryAuth,
  };
};
