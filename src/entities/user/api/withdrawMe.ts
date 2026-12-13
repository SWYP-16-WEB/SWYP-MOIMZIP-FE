import { ApiError } from '@/shared/api/apiError';

import { setMockAuthMode } from '../model/mockAuth';

// API-16 회원 탈퇴 (DELETE /api/v1/users/me). 성공하면 204이고 세션도 지워집니다.
// 서버 API가 아직 없어 같은 탭의 목업 로그인 상태만 비회원으로 바꿉니다. (내 정보 조회 API-12와 함께 연동)
// 개발 환경에서 주소에 ?withdraw=failed를 붙이면 502 WITHDRAWAL_FAILED를 확인할 수 있습니다.
// 연동 시 이 함수 내부만 axiosInstance 요청으로 바꿉니다. CSRF 헤더는 인터셉터가 붙입니다.
export const withdrawMe = async (): Promise<void> => {
  const shouldFail =
    process.env.NODE_ENV === 'development' &&
    new URLSearchParams(window.location.search).get('withdraw') === 'failed';
  if (shouldFail) {
    throw new ApiError({
      status: 502,
      code: 'WITHDRAWAL_FAILED',
      message: '회원 탈퇴를 완료하지 못했습니다.',
      errors: [],
    });
  }
  setMockAuthMode('guest');
};
