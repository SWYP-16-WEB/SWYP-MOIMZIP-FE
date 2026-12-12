// 2-1-3 참석자 정보 검증 (API-07 기준). 앞뒤 공백은 제거한 값으로 판단합니다.
const NAME_MAX_LENGTH = 20;
const EMAIL_MAX_LENGTH = 80;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 이름: 필수, 1~20자 (공백만 입력 불가)
export const hasValidName = (name: string) => {
  const trimmed = name.trim();
  return trimmed.length > 0 && trimmed.length <= NAME_MAX_LENGTH;
};

// 이메일: 선택. 입력했다면 형식과 80자 이하를 검사합니다.
export const hasValidEmail = (email: string) => {
  const trimmed = email.trim();
  return trimmed === '' || (trimmed.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(trimmed));
};
