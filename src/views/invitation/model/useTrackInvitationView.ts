'use client';

import { useEffect, useRef } from 'react';

import { type GaEventParams, trackEvent } from '@/shared/analytics';

import type { InvitationResult } from './useInvitation';

type ViewStatus = GaEventParams['view_invitation']['view_status'];

// 화면과 같은 우선순위(만료 → 응답 마감 → 이미 응답함 → 응답 가능)로 상태를 정합니다.
// 없는 초대장은 명세표 값에 없어 보내지 않고, 조회 중·조회 실패이거나 응답 기록을 아직 확인하지 못했으면(null) 기다립니다.
const getViewStatus = (
  result: InvitationResult,
  hasResponded: boolean | null,
): ViewStatus | null => {
  if (result.status === 'loading' || result.status === 'load_error') return null;
  if (result.status === 'error') return result.reason === 'expired' ? 'expired' : null;
  if (!result.invitation.rsvpOpen) return 'closed';
  if (hasResponded === null) return null;
  return hasResponded ? 'already_responded' : 'active';
};

// 2-1 진입 후 상태가 정해지면 view_invitation을 한 번 보냅니다. 응답 직후 기록이 생겨도 다시 보내지 않습니다.
export const useTrackInvitationView = (result: InvitationResult, hasResponded: boolean | null) => {
  const viewStatus = getViewStatus(result, hasResponded);
  const hasTrackedRef = useRef(false);

  useEffect(() => {
    if (!viewStatus || hasTrackedRef.current) return;
    hasTrackedRef.current = true;
    trackEvent('view_invitation', { view_status: viewStatus });
  }, [viewStatus]);
};
