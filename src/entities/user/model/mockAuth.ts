import type { User } from './types';

// 서버 API 연동 전(퍼블리싱 단계)에만 쓰는 목업입니다. API-12 연동 시 이 파일을 지웁니다.
// 회원·비회원 전환은 개발 환경(pnpm dev)에서만 동작하고, 배포 환경에서는 항상 비회원입니다.

type MockAuthMode = 'member' | 'guest';

const MOCK_AUTH_SEARCH_PARAM = 'auth';
const MOCK_AUTH_STORAGE_KEY = 'mock-auth';

export const MOCK_USER: User = {
  nickname: '하늘',
  email: 'haneul@example.com',
  settlementInfo: '회비는 당일 현금으로',
};

// 로그아웃·탈퇴 목업이 같은 탭을 비회원으로 바꿀 때 씁니다.
export const setMockAuthMode = (mode: MockAuthMode) => {
  if (process.env.NODE_ENV !== 'development') return;
  window.sessionStorage.setItem(MOCK_AUTH_STORAGE_KEY, mode);
};

const hasMockAuthMode = (value: string | null | undefined): value is MockAuthMode =>
  value === 'member' || value === 'guest';

// 우선순위: ?auth= 쿼리 → 같은 탭에 저장된 값 → NEXT_PUBLIC_MOCK_AUTH → guest
export const getMockAuthMode = (): MockAuthMode => {
  if (process.env.NODE_ENV !== 'development') {
    return 'guest';
  }

  const searchValue = new URLSearchParams(window.location.search).get(MOCK_AUTH_SEARCH_PARAM);

  if (hasMockAuthMode(searchValue)) {
    // 페이지를 이동해 쿼리가 사라져도 같은 탭에서는 값을 유지합니다.
    window.sessionStorage.setItem(MOCK_AUTH_STORAGE_KEY, searchValue);
    return searchValue;
  }

  const storedValue = window.sessionStorage.getItem(MOCK_AUTH_STORAGE_KEY);

  if (hasMockAuthMode(storedValue)) {
    return storedValue;
  }

  const envValue = process.env.NEXT_PUBLIC_MOCK_AUTH;

  return hasMockAuthMode(envValue) ? envValue : 'guest';
};
