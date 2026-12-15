import { axiosInstance } from '@/shared/api/axiosInstance';

// API-21 로그아웃 (POST /api/v1/auth/logout). 성공하면 204입니다. CSRF 헤더는 인터셉터가 붙입니다.
export const logout = async (): Promise<void> => {
  await axiosInstance.post('/v1/auth/logout');
};
