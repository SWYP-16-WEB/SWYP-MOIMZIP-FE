// 로그인 진입 위치(login_entry_point)입니다. 기능명세서 1-1-2·3-3-1·4-2-4, GA4 complete_login의 entry_point 값입니다.
// 로그인 화면(1-5)으로 가기 직전에 저장하고, 로그인 콜백에서 이동 위치를 정한 뒤 지웁니다.
export type LoginEntryPoint = 'landing_1_1' | 'dashboard_4_2' | 'prep_3_3';

const LOGIN_ENTRY_POINT_KEY = 'login_entry_point';
const LOGIN_ENTRY_POINTS: readonly LoginEntryPoint[] = ['landing_1_1', 'dashboard_4_2', 'prep_3_3'];

const isLoginEntryPoint = (value: string | null): value is LoginEntryPoint =>
  LOGIN_ENTRY_POINTS.some((entryPoint) => entryPoint === value);

// 저장하지 못해도 로그인은 이어갈 수 있으므로 실패 여부만 돌려줍니다.
export const saveLoginEntryPoint = (entryPoint: LoginEntryPoint): boolean => {
  try {
    window.sessionStorage.setItem(LOGIN_ENTRY_POINT_KEY, entryPoint);
    return true;
  } catch {
    return false;
  }
};

// 저장된 임의의 값은 쓰지 않고 알려진 진입 위치만 돌려줍니다.
export const readLoginEntryPoint = (): LoginEntryPoint | null => {
  try {
    const value = window.sessionStorage.getItem(LOGIN_ENTRY_POINT_KEY);
    return isLoginEntryPoint(value) ? value : null;
  } catch {
    return null;
  }
};

// expected를 넘기면 그 값이 저장되어 있을 때만 지웁니다.
export const clearLoginEntryPoint = (expected?: LoginEntryPoint): boolean => {
  try {
    if (!expected || window.sessionStorage.getItem(LOGIN_ENTRY_POINT_KEY) === expected) {
      window.sessionStorage.removeItem(LOGIN_ENTRY_POINT_KEY);
    }
    return true;
  } catch {
    return false;
  }
};
