// API-12 내 정보 조회 응답
export type User = {
  nickname: string;
  email: string | null;
  settlementInfo: string | null;
  profileImageUrl: string | null;
};

// API-20 내 정보 수정 요청. 세 값을 항상 함께 보내며, 이메일·정산정보는 null이면 지워집니다.
export type UpdateMeRequest = {
  nickname: string;
  email: string | null;
  settlementInfo: string | null;
};

// loading: 로그인 여부를 아직 확인하지 못한 상태 (서버 응답 전)
// error: 네트워크 오류·5xx 등으로 로그인 여부를 확인하지 못한 상태 (비회원으로 단정하지 않음)
export type AuthStatus = 'loading' | 'member' | 'guest' | 'error';

export type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'member'; user: User }
  | { status: 'guest'; user: null }
  | { status: 'error'; user: null };
