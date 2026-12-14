'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { eventDetailQueryOptions } from '@/entities/event';
import { isApiError, isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

const EVENT_NOT_FOUND_MESSAGE = '존재하지 않거나 보관 기간이 만료된 이벤트예요.';

// 이벤트 id는 양의 정수입니다. 형식이 틀리거나 너무 큰 값은 요청 없이 없는 이벤트로 처리합니다.
const hasEventIdFormat = (eventId: string) =>
  /^[1-9]\d*$/.test(eventId) && Number.isSafeInteger(Number(eventId));

// 다시 요청해도 소용없는 실패는 회원 홈(5-1)으로 보냅니다. 기준은 초대장 수정 화면(API-05)과 같습니다.
// 404는 안내 후, 403(남의 이벤트)은 안내 없이 이동합니다. message가 null이면 안내하지 않습니다.
const getEventDetailRedirect = (error: unknown) => {
  const code = isApiError(error) ? error.code : null;
  if (code === 'EVENT_NOT_FOUND') return { message: EVENT_NOT_FOUND_MESSAGE };
  if (code === 'FORBIDDEN') return { message: null };
  return null;
};

// 6-1·1-3 공통 상세 조회(API-09). 화면 선택은 응답의 status로 합니다.
export const useEventDetailQuery = (eventId: string) => {
  const router = useRouter();
  const { showToast } = useToast();
  const handled = useRef(false);
  const isValidId = hasEventIdFormat(eventId);
  const query = useQuery({ ...eventDetailQueryOptions(eventId), enabled: isValidId });

  const redirect = isValidId
    ? getEventDetailRedirect(query.error)
    : { message: EVENT_NOT_FOUND_MESSAGE };
  const shouldLeave = redirect !== null;
  const message = redirect?.message ?? null;

  useEffect(() => {
    if (!shouldLeave || handled.current) return;
    handled.current = true;
    if (message) showToast(message);
    router.replace(ROUTES.memberHome);
  }, [shouldLeave, message, router, showToast]);

  return {
    event: query.data,
    // 세션 만료(401)는 QueryProvider가 비회원으로 바꾸고 MemberGuard가 로그인 화면으로 보내므로 다시 불러오기를 띄우지 않습니다.
    isRetryableError: query.isError && !shouldLeave && !isSessionError(query.error),
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
};
