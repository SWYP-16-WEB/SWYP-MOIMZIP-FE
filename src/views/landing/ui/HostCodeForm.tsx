import { FilledInput } from '@/shared/ui';

import type { HostCodeFormState } from '../model/useHostCodeForm';

interface HostCodeFormProps {
  form: HostCodeFormState;
}

// 1-1 비회원 초대장 관리 코드 입력. 제출 버튼은 화면 하단 영역에 있고 `form` 속성(formId)으로 이 폼과 연결됩니다.
export const HostCodeForm = ({ form }: HostCodeFormProps) => (
  <form id={form.formId} noValidate onSubmit={form.submit}>
    <FilledInput
      label='비회원 초대장 관리 코드'
      required
      value={form.code}
      onChange={(event) => form.changeCode(event.target.value)}
      errorMessage={form.errorMessage}
      placeholder='초대장 작성 시 받은 코드를 입력해주세요.'
      autoComplete='off'
      autoCapitalize='characters'
      spellCheck={false}
    />
  </form>
);
