import { axiosInstance } from '@/shared/api/axiosInstance';

import type { UpdateMeRequest, User } from '../model/types';

// API-20 내 정보 수정 (PUT /api/v1/users/me). 바뀐 내 정보(API-12와 같은 모양)를 반환합니다. CSRF 헤더는 인터셉터가 붙입니다.
export const updateMe = async (request: UpdateMeRequest): Promise<User> => {
  const { data } = await axiosInstance.put<User>('/v1/users/me', request);
  return data;
};
