'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useState } from 'react';

import { isHostCodeFormat, saveHostCode } from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';

const ERROR_MESSAGE = {
  notFound: '존재하지 않는 이벤트예요',
  storage: '코드를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
} as const;

type HostCodeError = keyof typeof ERROR_MESSAGE;

// 1-1 관리 코드 입력 상태. 입력 폼과 하단 [확인] 버튼(폼 밖 하단 영역)이 같이 씁니다.
export const useHostCodeForm = () => {
  const router = useRouter();
  const formId = useId();
  const [code, setCode] = useState('');
  const [error, setError] = useState<HostCodeError | null>(null);

  // 빈 값(공백만 입력)은 제출하지 않습니다.
  const isEmpty = code.trim() === '';

  const changeCode = (value: string) => {
    setCode(value);
    setError(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isEmpty) return;

    // 형식이 틀린 코드는 존재하지 않는 코드입니다. 실제 존재 여부는 API-10이 확인합니다. (Phase 2)
    if (!isHostCodeFormat(code)) {
      setError('notFound');
      return;
    }
    if (!saveHostCode(code)) {
      setError('storage');
      return;
    }
    router.push(ROUTES.hostRsvps);
  };

  return {
    formId,
    code,
    errorMessage: error ? ERROR_MESSAGE[error] : undefined,
    isEmpty,
    changeCode,
    submit,
  };
};

export type HostCodeFormState = ReturnType<typeof useHostCodeForm>;
