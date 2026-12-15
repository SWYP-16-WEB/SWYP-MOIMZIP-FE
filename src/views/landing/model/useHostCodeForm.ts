'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useState } from 'react';

import { isHostCodeFormat, normalizeHostCode, saveHostCode } from '@/entities/event';
import { getHostRsvps, hostRsvpsQueryKey } from '@/entities/response';
import { isApiError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';

const ERROR_MESSAGE = {
  notFound: '존재하지 않는 이벤트예요',
  expired: '열람 기간(행사 시작 후 48시간)이 만료된 초대장이에요.',
  tooManyAttempts: '코드를 여러 번 잘못 입력했어요. 잠시 후 다시 시도해 주세요.',
  unknown: '코드를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.',
  storage: '코드를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
} as const;

type HostCodeError = keyof typeof ERROR_MESSAGE;

// API-10 에러는 HTTP 상태가 아니라 code로 나눕니다. HOST_CODE_INVALID(401)는 세션 만료가 아니므로 재로그인으로 보내지 않습니다.
const getHostCodeError = (error: unknown): HostCodeError => {
  const code = isApiError(error) ? error.code : null;
  if (code === 'HOST_CODE_INVALID') return 'notFound';
  if (code === 'EVENT_EXPIRED') return 'expired';
  if (code === 'TOO_MANY_ATTEMPTS') return 'tooManyAttempts';
  return 'unknown';
};

// 1-1 관리 코드 입력 상태. 입력 폼과 하단 [확인] 버튼(폼 밖 하단 영역)이 같이 씁니다.
export const useHostCodeForm = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const formId = useId();
  const [code, setCode] = useState('');
  const [error, setError] = useState<HostCodeError | null>(null);

  // 관리 코드로 참석현황(API-10)을 불러와 코드가 있는지 확인합니다.
  const verify = useMutation({ mutationFn: getHostRsvps });

  // 빈 값(공백만 입력)은 제출하지 않습니다.
  const isEmpty = code.trim() === '';

  const changeCode = (value: string) => {
    setCode(value);
    setError(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isEmpty || verify.isPending) return;

    // 형식이 틀린 코드는 요청 없이 존재하지 않는 코드로 안내합니다. (틀린 요청이 쌓여 429가 되는 것도 막습니다)
    if (!isHostCodeFormat(code)) {
      setError('notFound');
      return;
    }

    const hostCode = normalizeHostCode(code);
    verify.mutate(hostCode, {
      onSuccess: (rsvps) => {
        if (!saveHostCode(hostCode)) {
          setError('storage');
          return;
        }
        // 4-2가 같은 응답을 다시 요청하지 않도록 캐시에 넣어 둡니다.
        queryClient.setQueryData(hostRsvpsQueryKey, rsvps);
        router.push(ROUTES.hostRsvps);
      },
      onError: (requestError) => setError(getHostCodeError(requestError)),
    });
  };

  return {
    formId,
    code,
    errorMessage: error ? ERROR_MESSAGE[error] : undefined,
    isEmpty,
    isSubmitting: verify.isPending,
    changeCode,
    submit,
  };
};

export type HostCodeFormState = ReturnType<typeof useHostCodeForm>;
