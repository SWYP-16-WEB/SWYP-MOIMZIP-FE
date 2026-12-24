import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';

import type { KakaoFeedMessage } from '@/shared/sdk/kakao';

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalKey = process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY;
// 실제 키 없이 SDK 경계만 검증합니다.
process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY = 'test-javascript-key';
const data = { url: 'https://example.com/invitations/publicCode', title: '생일 모임' };
const setWindow = (value: object) =>
  Object.defineProperty(globalThis, 'window', { configurable: true, value });

afterEach(() => {
  if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
  else Reflect.deleteProperty(globalThis, 'window');
});
after(() => {
  if (originalKey === undefined) delete process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY;
  else process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY = originalKey;
});

test('사진이 없으면 공개 링크 기준의 기본 OG 이미지를 2:1 크기로 사용한다', async () => {
  const { createInvitationShareMessage } = await import('./shareInvitation');
  assert.deepEqual(createInvitationShareMessage(data), {
    objectType: 'feed',
    content: {
      title: data.title,
      imageUrl: 'https://example.com/images/og-image.png?v=2',
      imageWidth: 800,
      imageHeight: 400,
      link: { mobileWebUrl: data.url, webUrl: data.url },
    },
  });
});

test('대표 사진은 원격 주소만 사용하고 임시·잘못된 주소는 기본 이미지로 대체한다', async () => {
  const { createInvitationShareMessage } = await import('./shareInvitation');
  const photoUrl = 'https://images.example.com/photo.jpg';
  const { content } = createInvitationShareMessage({ ...data, photoUrl });
  assert.equal(content.imageUrl, photoUrl);
  // 대표 사진도 1:1로 잘리지 않도록 같은 2:1 크기를 보냅니다.
  assert.equal(content.imageWidth, 800);
  assert.equal(content.imageHeight, 400);
  assert.equal(
    createInvitationShareMessage({ ...data, photoUrl: '/images/photo.png' }).content.imageUrl,
    'https://example.com/images/photo.png',
  );
  ['blob:https://example.com/temp', 'data:image/png;base64,AA', 'invalid'].forEach((photo) => {
    assert.equal(
      createInvitationShareMessage({ ...data, photoUrl: photo }).content.imageUrl,
      'https://example.com/images/og-image.png?v=2',
    );
  });
});

test('SDK를 초기화하고 제목·사진·사진 크기·공개 링크만 동기 전달한다', async () => {
  const { shareInvitation } = await import('./shareInvitation');
  let initialized = false;
  let shared: KakaoFeedMessage | undefined;
  let initCount = 0;
  setWindow({
    Kakao: {
      isInitialized: () => initialized,
      init: (key: string) => {
        assert.equal(key, 'test-javascript-key');
        initialized = true;
        initCount += 1;
      },
      Share: {
        sendDefault: (message: KakaoFeedMessage) => {
          shared = message;
        },
      },
    },
  });
  const outcome = shareInvitation({ ...data, photoUrl: 'https://images.example.com/photo.jpg' });
  // await 전에 호출되어 사용자 동작 안에서 SDK가 실행됩니다.
  assert.equal(shared?.content.title, data.title);
  assert.equal(await outcome, 'shared');
  await shareInvitation(data);
  assert.equal(initCount, 1);
  assert.deepEqual(Object.keys(shared?.content ?? {}).sort(), [
    'imageHeight',
    'imageUrl',
    'imageWidth',
    'link',
    'title',
  ]);
});

test('SDK 미로딩·호출 실패를 공유 성공이나 자동 복사로 바꾸지 않는다', async () => {
  const { shareInvitation } = await import('./shareInvitation');
  setWindow({});
  assert.equal(await shareInvitation(data), 'failed');
  setWindow({
    Kakao: {
      isInitialized: () => true,
      Share: {
        sendDefault: () => {
          throw new Error('denied');
        },
      },
    },
  });
  assert.equal(await shareInvitation(data), 'failed');
});

test('웹 주소가 아닌 링크는 SDK에 전달하지 않는다', async () => {
  const { shareInvitation } = await import('./shareInvitation');
  setWindow({ Kakao: { Share: { sendDefault: () => assert.fail('invalid link') } } });
  assert.equal(await shareInvitation({ ...data, url: 'javascript:alert(1)' }), 'failed');
});

test('OS 공유를 지원하면 제목·링크만 넘기고, 닫기는 무시하고 호출이 거부되면 링크를 복사한다', async () => {
  const { shareInvitationNatively } = await import('./shareInvitation');
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const copied: string[] = [];
  const clipboard = {
    writeText: async (text: string) => {
      copied.push(text);
    },
  };
  const setShare = (share: (value: ShareData) => Promise<void>) =>
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { share, clipboard },
    });
  try {
    let shared: ShareData | undefined;
    setShare(async (value) => {
      shared = value;
    });
    assert.equal(await shareInvitationNatively(data), 'shared');
    assert.deepEqual(shared, data);
    setShare(async () => {
      throw new DOMException('closed', 'AbortError');
    });
    assert.equal(await shareInvitationNatively(data), 'cancelled');
    assert.deepEqual(copied, []);
    setShare(async () => {
      throw new DOMException('denied', 'NotAllowedError');
    });
    assert.equal(await shareInvitationNatively(data), 'copied');
    assert.deepEqual(copied, [data.url]);
  } finally {
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
    else Reflect.deleteProperty(globalThis, 'navigator');
  }
});
