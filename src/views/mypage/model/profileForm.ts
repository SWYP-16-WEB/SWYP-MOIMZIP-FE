import type { UpdateMeRequest, User } from '@/entities/user';

export const NICKNAME_MAX_LENGTH = 30;
export const EMAIL_MAX_LENGTH = 80;
export const SETTLEMENT_INFO_MAX_LENGTH = 40;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ProfileFormValues {
  nickname: string;
  email: string;
  settlementInfo: string;
}

export type ProfileFormField = keyof ProfileFormValues;

export const getProfileFormValues = (user: User): ProfileFormValues => ({
  nickname: user.nickname,
  email: user.email ?? '',
  settlementInfo: user.settlementInfo ?? '',
});

// 필수 항목(이름)이 비어 있으면 [완료]를 누를 수 없게 합니다.
export const hasRequiredProfileValues = (values: ProfileFormValues) =>
  values.nickname.trim() !== '';

// 서버도 앞뒤 공백을 떼고 저장하므로 같은 기준으로 검사합니다. (API-20)
export const getProfileFormError = (
  values: ProfileFormValues,
): { field: ProfileFormField; message: string } | null => {
  const nickname = values.nickname.trim();
  const email = values.email.trim();
  const settlementInfo = values.settlementInfo.trim();

  if (!nickname) return { field: 'nickname', message: '이름을 입력해주세요.' };
  if (nickname.length > NICKNAME_MAX_LENGTH) {
    return { field: 'nickname', message: `이름은 ${NICKNAME_MAX_LENGTH}자 이내로 입력해주세요.` };
  }
  if (email && (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email))) {
    return { field: 'email', message: '이메일 형식을 확인해주세요.' };
  }
  if (settlementInfo.length > SETTLEMENT_INFO_MAX_LENGTH) {
    return {
      field: 'settlementInfo',
      message: `정산정보는 ${SETTLEMENT_INFO_MAX_LENGTH}자 이내로 입력해주세요.`,
    };
  }
  return null;
};

// 저장했을 때 실제로 바뀌는 값이 있는지 봅니다. 앞뒤 공백만 바꾼 것은 바뀐 것으로 보지 않습니다.
export const hasProfileChanges = (user: User, values: ProfileFormValues) => {
  const request = createUpdateMeRequest(values);
  return (
    request.nickname !== user.nickname ||
    request.email !== user.email ||
    request.settlementInfo !== user.settlementInfo
  );
};

// 이메일·정산정보를 비우면 null로 보내 서버에서 지웁니다.
export const createUpdateMeRequest = (values: ProfileFormValues): UpdateMeRequest => ({
  nickname: values.nickname.trim(),
  email: values.email.trim() || null,
  settlementInfo: values.settlementInfo.trim() || null,
});
