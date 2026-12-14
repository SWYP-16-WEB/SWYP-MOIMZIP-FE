// API-21 로그아웃 (POST /api/v1/auth/logout). 성공하면 204입니다.
// 아직 연동 전이라 요청을 보내지 않습니다. 화면은 성공으로 보고 me 캐시만 비회원으로 바꾸므로, 서버 세션은 남아 새로고침하면 다시 회원으로 보입니다.
// 연동 시 이 함수 내부만 axiosInstance 요청으로 바꿉니다. CSRF 헤더는 인터셉터가 붙입니다.
export const logout = async (): Promise<void> => {};
