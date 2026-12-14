import { ApiError } from '@/shared/api/apiError';

// API-16 회원 탈퇴 (DELETE /api/v1/users/me). 성공하면 204이고 세션도 지워집니다.
// 아직 연동 전이라 요청을 보내지 않습니다. 화면은 성공으로 보고 me 캐시만 비회원으로 바꾸므로, 서버 세션은 남아 새로고침하면 다시 회원으로 보입니다.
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
};
