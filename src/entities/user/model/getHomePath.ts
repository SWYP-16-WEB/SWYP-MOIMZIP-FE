import { ROUTES } from '@/shared/config/routes';

import type { AuthStatus } from './types';

// 로고·[완료] 버튼처럼 권한별 홈으로 보내는 곳에서 씁니다. (회원 5-1, 비회원 1-1)
export const getHomePath = (status: AuthStatus) =>
  status === 'member' ? ROUTES.memberHome : ROUTES.landing;
