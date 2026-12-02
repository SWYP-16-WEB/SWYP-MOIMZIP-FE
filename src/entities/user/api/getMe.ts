import { getMockAuthMode, MOCK_USER } from '../model/mockAuth';
import type { User } from '../model/types';

export const meQueryKey = ['users', 'me'] as const;

// API-12 내 정보 조회 (GET /api/v1/users/me). 로그인하지 않았으면 null을 반환합니다.
// 서버 API가 아직 없어 목업 값을 돌려줍니다.
// 연동 시 이 함수 내부만 axiosInstance 요청으로 바꾸고, 401 응답은 null로 변환합니다.
export const getMe = async (): Promise<User | null> =>
  getMockAuthMode() === 'member' ? MOCK_USER : null;
