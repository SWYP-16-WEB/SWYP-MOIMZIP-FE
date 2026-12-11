import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { copyText } from '@/shared/utils/copyText';

import { shareInvitation } from './shareInvitation';

const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
const data = { url: 'https://example.com/invitations/publicCode', title: '생일 모임' };
const setNavigator = (value: object) =>
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value });

afterEach(() => {
  if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
  else Reflect.deleteProperty(globalThis, 'navigator');
});

test('브라우저 공유에는 초대장 제목과 공개 링크만 전달한다', async () => {
  let shared: unknown;
  setNavigator({
    share: async (value: unknown) => {
      shared = value;
    },
  });
  assert.equal(await shareInvitation(data), 'shared');
  assert.deepEqual(shared, data);
});

test('공유 취소는 실패로 알리거나 링크를 자동 복사하지 않는다', async () => {
  let copied = false;
  setNavigator({
    share: async () => {
      throw new DOMException('cancelled', 'AbortError');
    },
    clipboard: {
      writeText: async () => {
        copied = true;
      },
    },
  });
  assert.equal(await shareInvitation(data), 'cancelled');
  assert.equal(copied, false);
});

test('공유를 지원하지 않으면 공개 링크 복사로 이어진다', async () => {
  let copied = '';
  setNavigator({
    clipboard: {
      writeText: async (value: string) => {
        copied = value;
      },
    },
  });
  assert.equal(await shareInvitation(data), 'copied');
  assert.equal(copied, data.url);
});

test('canShare가 false면 네이티브 공유를 호출하지 않고 복사한다', async () => {
  setNavigator({
    canShare: () => false,
    share: async () => {
      assert.fail('unsupported');
    },
    clipboard: { writeText: async () => {} },
  });
  assert.equal(await shareInvitation(data), 'copied');
});

test('공유 거부와 클립보드 실패를 성공으로 반환하지 않는다', async () => {
  setNavigator({
    share: async () => {
      throw new Error('denied');
    },
  });
  assert.equal(await shareInvitation(data), 'failed');
  setNavigator({
    clipboard: {
      writeText: async () => {
        throw new Error('denied');
      },
    },
  });
  assert.equal(await copyText(data.url), false);
  assert.equal(await copyText(''), false);
});
