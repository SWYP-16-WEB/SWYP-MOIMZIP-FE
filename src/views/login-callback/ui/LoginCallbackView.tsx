'use client';

import { TextButton } from '@/shared/ui';

import { useLoginCallback } from '../model/useLoginCallback';

export const LoginCallbackView = () => {
  const {
    isError,
    hasStorageError,
    isCreateEntry,
    handleRetryAuth,
    handleRestoreDraft,
    handleFallback,
  } = useLoginCallback();

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-[1.2rem] text-center'>
      <h1 className='head-b-28'>로그인 확인</h1>
      {hasStorageError && (
        <>
          <p role='alert' className='body-md-14'>
            작성 내용을 불러오지 못했어요. 브라우저 저장 공간을 확인한 뒤 다시 시도해주세요.
          </p>
          <TextButton onClick={handleRestoreDraft}>작성 내용 다시 불러오기</TextButton>
          <TextButton onClick={handleFallback}>
            {isCreateEntry ? '옵션 선택으로 돌아가기' : '홈으로 이동하기'}
          </TextButton>
        </>
      )}
      {!hasStorageError && isError && (
        <>
          <p role='alert' className='body-md-14'>
            로그인 상태를 확인하지 못했어요. 잠시 후 다시 시도해주세요.
          </p>
          <TextButton onClick={handleRetryAuth}>다시 확인하기</TextButton>
        </>
      )}
      {!hasStorageError && !isError && (
        <p role='status' className='body-md-14'>
          로그인 상태를 확인하고 있어요.
        </p>
      )}
    </main>
  );
};
