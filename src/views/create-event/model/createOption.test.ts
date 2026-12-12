import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getCreateOptionPath } from './createOption';

test('옵션을 선택하지 않으면 다음 경로가 없다', () => {
  assert.equal(getCreateOptionPath(null, 'member'), null);
  assert.equal(getCreateOptionPath(null, 'guest'), null);
});

test('초대장만은 인증 확인 중·실패를 포함해 누구나 미리보기로 간다', () => {
  (['member', 'guest', 'loading', 'error'] as const).forEach((status) => {
    assert.equal(getCreateOptionPath('invitation', status), '/create/preview');
  });
});

test('준비 옵션은 회원은 체크리스트, 비회원은 로그인으로 이동한다', () => {
  assert.equal(getCreateOptionPath('preparation', 'member'), '/create/checklist');
  assert.equal(getCreateOptionPath('preparation', 'guest'), '/login');
  assert.equal(getCreateOptionPath('preparation', 'loading'), null);
  assert.equal(getCreateOptionPath('preparation', 'error'), null);
});
