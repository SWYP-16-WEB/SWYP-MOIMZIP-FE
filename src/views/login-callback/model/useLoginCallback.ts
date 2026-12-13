'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { clearLoginEntryPoint, meQueryKey, readLoginEntryPoint, useAuth } from '@/entities/user';
import { getCreateEventLoginReturnPath, useCreateEventDraft } from '@/features/create-event';
import { trackEvent } from '@/shared/analytics';
import { ROUTES } from '@/shared/config/routes';

// 카카오 로그인 성공 후 돌아오는 화면입니다. (server-integration.md#카카오-로그인-흐름)
// 회원을 확인하면 진입 위치를 지우고 3-3 진입은 7-1, 그 외(1-1·4-2·진입 정보 없음)는 5-1로 이동합니다.

// 진입 위치는 이 화면에 머무는 동안 바뀌지 않으므로 구독 없이 읽습니다. (서버 렌더링에서는 알 수 없어 false)
const subscribeNothing = () => () => {};
const getIsCreateEntry = () => readLoginEntryPoint() === 'prep_3_3';
const getServerIsCreateEntry = () => false;

export const useLoginCallback = () => {
  const { status } = useAuth();
  const { isRestored, storageAvailable, restoreDraft } = useCreateEventDraft();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [isChecked, setIsChecked] = useState(false);
  const isCreateEntry = useSyncExternalStore(
    subscribeNothing,
    getIsCreateEntry,
    getServerIsCreateEntry,
  );

  // 서버가 방금 세션을 만들었으므로 로그인 전에 받아 둔 비회원 응답을 쓰지 않고 API-12로 다시 확인합니다.
  // 새로 열린 페이지라 useAuth가 이미 조회 중이면 그 요청을 취소하지 않고 결과를 기다립니다. (API-12 중복 호출 방지)
  const refreshMe = useCallback(
    () =>
      queryClient
        .invalidateQueries({ queryKey: meQueryKey }, { cancelRefetch: false })
        .finally(() => setIsChecked(true)),
    [queryClient],
  );

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  // 저장소를 읽지 못하면 5-1로 보내지 않고 다시 불러오게 합니다. 진입 위치도 함께 읽지 못하므로 3-3 여부와 상관없이 안내합니다.
  const hasStorageError = isRestored && !storageAvailable;

  useEffect(() => {
    if (!isChecked) return;
    // 로그인 실패는 서버가 /login?error=...로 보내므로, 여기서 비회원이면 세션이 만들어지지 않은 경우입니다.
    if (status === 'guest') {
      router.replace(`${ROUTES.login}?error=KAKAO_AUTH_FAILED`);
      return;
    }
    if (status !== 'member' || !isRestored || hasStorageError) return;
    const path = getCreateEventLoginReturnPath() ?? ROUTES.memberHome;
    const entryPoint = readLoginEntryPoint();
    // 진입 위치를 지우지 못하면 이동하지 않습니다. 남은 값으로 다음 로그인이 잘못된 곳에 가지 않도록 하기 위해서입니다.
    if (!clearLoginEntryPoint()) return;
    // GA4 complete_login: 지운 뒤에 보내 effect가 다시 실행돼도 한 번만 보냅니다.
    // 진입 위치가 없는 로그인(회원 전용 화면 가드 등)은 명세표의 entry_point 값이 없어 보내지 않습니다.
    if (entryPoint) trackEvent('complete_login', { entry_point: entryPoint });
    router.replace(path);
  }, [hasStorageError, isChecked, isRestored, router, status]);

  return {
    isError: isChecked && status === 'error',
    hasStorageError,
    handleRetryAuth: () => void refreshMe(),
    handleRestoreDraft: restoreDraft,
    // 복귀 버튼은 3-3에서 들어온 경우에만 옵션 선택(3-3)으로 보냅니다.
    // 그 외(1-1·4-2, 저장 공간을 읽지 못해 진입 위치를 모르는 경우)는 되돌아갈 초안이 없어 3-3이 다시 3-1로 보내므로 5-1로 보냅니다.
    isCreateEntry,
    handleFallback: () => router.replace(isCreateEntry ? ROUTES.createOption : ROUTES.memberHome),
  };
};
