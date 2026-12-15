import { axiosInstance } from '@/shared/api/axiosInstance';

// API-16 회원 탈퇴 (DELETE /api/v1/users/me). 성공하면 204이고 세션도 지워집니다. CSRF 헤더는 인터셉터가 붙입니다.
// 중간에 실패하면 502 WITHDRAWAL_FAILED이며, 다시 보내면 남은 단계가 이어집니다.
export const withdrawMe = async (): Promise<void> => {
  await axiosInstance.delete('/v1/users/me');
};
