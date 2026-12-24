'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { isApiError, isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

// 참석현황을 조회하는 사람. 회원은 API-08, 라이트 호스트는 API-10을 씁니다.
export type RsvpsViewer = 'member' | 'host';

const MESSAGE = {
  hostCodeInvalid: '존재하지 않는 이벤트예요',
  eventExpired: '열람 기간(행사 시작 후 48시간)이 만료된 초대장이에요.',
  eventNotFound: '존재하지 않거나 보관 기간이 만료된 이벤트예요.',
  forbidden: '접근 권한이 없는 이벤트예요.',
  tooManyAttempts: '요청이 많아 잠시 후 다시 시도해 주세요.',
  unknown: '참석 현황을 불러오지 못했어요.\n잠시 후 다시 시도해 주세요.',
} as const;

// 화면을 떠나야 하는 실패. message가 null이면 안내 없이 이동합니다.
interface RsvpsRedirect {
  href: string;
  message: string | null;
}

/*
 * 참석현황(API-08·10) 실패 중 다시 요청해도 소용없어 화면을 떠나야 하는 경우입니다. 4-2와 2-3이 같은 기준을 씁니다.
 * - 라이트 호스트: 관리 코드 401은 세션 만료가 아니므로 재로그인으로 보내지 않고 1-1로 보냅니다.
 *   API-14 라이트 경로의 404·403은 안내 후 1-1로 보냅니다. (API-10은 두 코드를 주지 않음)
 * - 회원: 수정 화면(API-05)과 같이 404·403은 안내 후 회원 홈으로 보냅니다.
 */
export const getRsvpsRedirect = (error: unknown, viewer: RsvpsViewer): RsvpsRedirect | null => {
  const code = isApiError(error) ? error.code : null;
  if (viewer === 'host') {
    if (code === 'HOST_CODE_INVALID')
      return { href: ROUTES.landing, message: MESSAGE.hostCodeInvalid };
    if (code === 'EVENT_EXPIRED') return { href: ROUTES.landing, message: MESSAGE.eventExpired };
    if (code === 'EVENT_NOT_FOUND') return { href: ROUTES.landing, message: MESSAGE.eventNotFound };
    if (code === 'FORBIDDEN') return { href: ROUTES.landing, message: MESSAGE.forbidden };
    return null;
  }
  if (code === 'EVENT_EXPIRED') return { href: ROUTES.memberHome, message: MESSAGE.eventExpired };
  if (code === 'EVENT_NOT_FOUND')
    return { href: ROUTES.memberHome, message: MESSAGE.eventNotFound };
  if (code === 'FORBIDDEN') return { href: ROUTES.memberHome, message: MESSAGE.forbidden };
  return null;
};

// 머무르며 다시 불러올 수 있는 실패인지 확인합니다.
// 세션 만료(401)는 QueryProvider가 비회원으로 바꾸고 MemberGuard가 로그인 화면으로 보내므로 제외합니다.
export const hasRetryableRsvpsError = (error: unknown, viewer: RsvpsViewer) =>
  getRsvpsRedirect(error, viewer) === null && !isSessionError(error);

// 다시 불러올 수 있는 실패의 안내 문구
export const getRsvpsErrorMessage = (error: unknown) =>
  isApiError(error) && error.code === 'TOO_MANY_ATTEMPTS'
    ? MESSAGE.tooManyAttempts
    : MESSAGE.unknown;

// 이동이 필요한 실패면 한 번만 안내하고 이동합니다. onRedirect는 이동 직전에 부릅니다. (저장된 관리 코드 삭제 등)
// onRedirect는 렌더마다 바뀌지 않는 함수(모듈 함수 등)를 넘깁니다.
export const useRsvpsRedirect = (error: unknown, viewer: RsvpsViewer, onRedirect?: () => void) => {
  const router = useRouter();
  const { showToast } = useToast();
  const handled = useRef(false);
  const redirect = error ? getRsvpsRedirect(error, viewer) : null;
  const href = redirect?.href;
  const message = redirect?.message;

  useEffect(() => {
    if (!href || handled.current) return;
    handled.current = true;
    onRedirect?.();
    if (message) showToast(message);
    router.replace(href);
  }, [href, message, onRedirect, router, showToast]);
};
