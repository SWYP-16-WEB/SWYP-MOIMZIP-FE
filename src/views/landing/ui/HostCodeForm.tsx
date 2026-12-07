'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useId, useState } from 'react';

import { isHostCodeFormat, saveHostCode } from '@/entities/event';
import { RequiredIcon } from '@/shared/assets';
import { ROUTES } from '@/shared/config/routes';
import { FilledInput, PrimaryButton } from '@/shared/ui';

const ERROR_MESSAGE = {
  notFound: '존재하지 않는 이벤트예요',
  storage: '코드를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
} as const;

type HostCodeError = keyof typeof ERROR_MESSAGE;

export const HostCodeForm = () => {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [code, setCode] = useState('');
  const [error, setError] = useState<HostCodeError | null>(null);

  const isEmpty = code.trim() === '';

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isEmpty) return;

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

  return (
    <form noValidate onSubmit={handleSubmit} className='flex flex-col'>
      <label htmlFor={inputId} className='flex items-center gap-[0.4rem] body-md-14 font-bold'>
        비회원 초대장 관리 코드
        <RequiredIcon aria-hidden='true' className='text-text-error' />
      </label>
      <FilledInput
        id={inputId}
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          setError(null);
        }}
        placeholder='초대장 작성 시 받은 코드를 입력해주세요.'
        autoComplete='off'
        autoCapitalize='characters'
        spellCheck={false}
        required
        invalid={error !== null}
        aria-describedby={error ? errorId : undefined}
        className='mt-[0.3rem]'
      />
      {error ? (
        <p id={errorId} role='alert' className='mt-[0.6rem] caption-rg-12 text-text-error'>
          {ERROR_MESSAGE[error]}
        </p>
      ) : null}
      <PrimaryButton type='submit' disabled={isEmpty} className='mt-[3rem] w-full'>
        확인
      </PrimaryButton>
    </form>
  );
};
