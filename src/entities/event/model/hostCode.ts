// 코드는 16자이고 숫자 2~9와 I·O를 뺀 대문자로 이루어집니다. 서버는 소문자·공백·하이픈이 섞여도 받습니다.
const HOST_CODE_PATTERN = /^[2-9A-HJ-NP-Z]{16}$/;

// 관리 코드는 URL에 넣지 않고 같은 탭의 sessionStorage로만 화면 사이에 전달합니다.
const HOST_CODE_STORAGE_KEY = 'moimzip:host-code';

// 대문자로 바꾸고 공백·하이픈을 뺍니다.
export const normalizeHostCode = (code: string) => code.toUpperCase().replace(/[\s-]/g, '');

// 형식이 맞지 않으면 서버에 묻지 않아도 존재하지 않는 코드입니다. (틀린 요청이 쌓여 429가 되는 것도 막습니다)
export const isHostCodeFormat = (code: string) => HOST_CODE_PATTERN.test(normalizeHostCode(code));

// 저장하지 못하면(사생활 보호 모드 등) false를 돌려줍니다.
export const saveHostCode = (code: string) => {
  try {
    window.sessionStorage.setItem(HOST_CODE_STORAGE_KEY, normalizeHostCode(code));
    return true;
  } catch {
    return false;
  }
};

// 저장된 코드가 없거나 읽지 못하면(사생활 보호 모드 등) null을 돌려줍니다.
export const getHostCode = () => {
  try {
    return window.sessionStorage.getItem(HOST_CODE_STORAGE_KEY);
  } catch {
    return null;
  }
};

// 서버가 코드를 찾지 못했거나(HOST_CODE_INVALID) 열람 기간이 끝난(EVENT_EXPIRED) 코드는 지웁니다.
export const clearHostCode = () => {
  try {
    window.sessionStorage.removeItem(HOST_CODE_STORAGE_KEY);
  } catch {
    // 저장소에 접근하지 못하면 지울 코드도 없습니다.
  }
};
