'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/entities/user';
import {
  clearCreateEventLoginEntry,
  getCreateEventLoginReturnPath,
  useCreateEventDraft,
} from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { TextButton } from '@/shared/ui';

// 외부 인증 처리는 로그인 작업에서 연결합니다. 3-3 진입 정보는 회원 확인 후에만 소비합니다.
export const LoginCallbackView = () => {
  // Phase 1에서는 공통 인증 훅의 목업을 사용합니다. 세션 재확인은 API 연동 때 연결합니다.
  const { status } = useAuth();
  const { isRestored, storageAvailable, restoreDraft } = useCreateEventDraft();
  const router = useRouter();
  const hasStorageError = isRestored && !storageAvailable;

  useEffect(() => {
    if (status !== 'member' || !isRestored || !storageAvailable) return;
    const path = getCreateEventLoginReturnPath();
    if (!path) return;
    if (!clearCreateEventLoginEntry()) return;
    router.replace(path);
  }, [isRestored, router, status, storageAvailable]);

  const handleBack = () => router.replace(ROUTES.createOption);

  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-[1.2rem] text-center'>
      <h1 className='head-b-28'>로그인 확인</h1>
      {hasStorageError ? (
        <>
          <p role='alert' className='body-md-14'>
            작성 내용을 불러오지 못했어요. 브라우저 저장 공간을 확인한 뒤 다시 시도해주세요.
          </p>
          <TextButton onClick={restoreDraft}>작성 내용 다시 불러오기</TextButton>
        </>
      ) : (
        <p role={status === 'error' ? 'alert' : 'status'} className='body-md-14'>
          {status === 'loading' || !isRestored
            ? '로그인 상태와 작성 내용을 확인하고 있어요.'
            : '이동하지 않으면 옵션 선택 화면으로 돌아가 다시 진행해주세요.'}
        </p>
      )}
      <TextButton onClick={handleBack}>옵션 선택으로 돌아가기</TextButton>
    </main>
  );
};
