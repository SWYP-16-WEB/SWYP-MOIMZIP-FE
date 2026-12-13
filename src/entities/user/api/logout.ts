import { setMockAuthMode } from '../model/mockAuth';

// API-21 로그아웃 (POST /api/v1/auth/logout). 성공하면 204입니다.
// 서버 API가 아직 없어 같은 탭의 목업 로그인 상태만 비회원으로 바꿉니다. (내 정보 조회 API-12와 함께 연동)
// 연동 시 이 함수 내부만 axiosInstance 요청으로 바꿉니다. CSRF 헤더는 인터셉터가 붙입니다.
export const logout = async (): Promise<void> => {
  setMockAuthMode('guest');
};
