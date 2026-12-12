// API-13 카카오 로그인은 요청이 아니라 브라우저 이동입니다. (docs/architecture/server-integration.md#카카오-로그인-흐름)
const KAKAO_LOGIN_PATH = '/api/v1/auth/login/kakao';

// Next 페이지가 아니라 서버로 넘어가는 주소라 router.push가 아닌 전체 페이지 이동을 합니다.
export const startKakaoLogin = () => {
  window.location.href = new URL(KAKAO_LOGIN_PATH, window.location.origin).href;
};
