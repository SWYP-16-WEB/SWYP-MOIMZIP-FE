import type { UpdateMeRequest, User } from '../model/types';

// API-20 내 정보 수정 (PUT /api/v1/users/me). 바뀐 내 정보를 반환합니다.
// 서버 API가 아직 없어 보낸 값을 그대로 돌려줍니다. (내 정보 조회 API-12와 함께 연동)
// 연동 시 이 함수 내부만 axiosInstance 요청으로 바꿉니다. CSRF 헤더는 인터셉터가 붙입니다.
// 목업은 프로필 사진 주소를 몰라 null을 돌려주므로 저장 후 기본 실루엣으로 바뀝니다. 실제 응답은 API-12와 같은 값을 줍니다.
export const updateMe = async (request: UpdateMeRequest): Promise<User> => ({
  ...request,
  profileImageUrl: null,
});
