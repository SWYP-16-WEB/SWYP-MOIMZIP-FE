'use client';

import { useQuery } from '@tanstack/react-query';

import { getInvitation, type GuestInvitation, invitationQueryKey } from '@/entities/event';
import { isApiError } from '@/shared/api/apiError';

export type InvitationResult =
  | { status: 'loading' }
  | { status: 'ok'; invitation: GuestInvitation }
  | { status: 'error'; reason: 'not_found' | 'expired' }
  | { status: 'load_error' };

const getErrorReason = (error: unknown) => {
  if (!isApiError(error)) return null;
  if (error.code === 'INVITATION_NOT_FOUND') return 'not_found';
  if (error.code === 'EVENT_EXPIRED') return 'expired';
  return null;
};

// API-06 초대장 조회
export const useInvitation = (shareCode: string) => {
  const query = useQuery({
    queryKey: invitationQueryKey(shareCode),
    queryFn: ({ signal }) => getInvitation(shareCode, { signal }),
    // 없는 초대장·만료는 다시 불러와도 같으므로 재시도하지 않고, 그 외 실패만 1번 다시 시도합니다.
    retry: (failureCount, error) => getErrorReason(error) === null && failureCount < 1,
  });

  const getResult = (): InvitationResult => {
    if (query.data) return { status: 'ok', invitation: query.data };
    if (query.isError) {
      const reason = getErrorReason(query.error);
      return reason ? { status: 'error', reason } : { status: 'load_error' };
    }
    return { status: 'loading' };
  };

  return {
    result: getResult(),
    isFetching: query.isFetching,
    refetch: () => void query.refetch(),
  };
};
