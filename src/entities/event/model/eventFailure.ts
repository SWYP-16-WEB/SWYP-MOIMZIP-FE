import { isApiError } from '@/shared/api/apiError';

// 조회·저장 모두 같은 확정 문구와 복귀 정책을 사용합니다.
export const getEventFailure = (error: unknown) => {
  const code = isApiError(error) ? error.code : null;
  if (code === 'EVENT_ENDED')
    return { destination: 'event', message: '종료된 이벤트는 수정할 수 없어요.' } as const;
  if (code === 'EVENT_NOT_FOUND')
    return {
      destination: 'home',
      message: '존재하지 않거나 보관 기간이 만료된 이벤트예요.',
    } as const;
  if (code === 'FORBIDDEN') return { destination: 'home', message: null } as const;
  return null;
};
