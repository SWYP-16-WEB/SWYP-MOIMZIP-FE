import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getTimePickerValue, getTimeString } from './timePickerUtils';

test('24시간제 시각을 오전·오후 선택값으로 나누고 다시 합친다', () => {
  assert.deepEqual(getTimePickerValue('00:00'), { meridiem: 'AM', hour: '12', minute: '00' });
  assert.deepEqual(getTimePickerValue('18:30'), { meridiem: 'PM', hour: '6', minute: '30' });
  for (const time of ['00:00', '09:10', '12:00', '18:30', '23:50'])
    assert.equal(getTimeString(getTimePickerValue(time)), time);
});

test('덜 골랐거나 선택지에 없는 분이면 시각을 만들지 않는다', () => {
  assert.equal(getTimeString(getTimePickerValue(null)), null);
  assert.equal(getTimeString({ meridiem: 'AM', hour: null, minute: '00' }), null);
  assert.equal(getTimeString(getTimePickerValue('18:37')), null);
});
