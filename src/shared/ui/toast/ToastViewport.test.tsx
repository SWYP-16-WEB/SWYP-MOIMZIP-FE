import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore, Provider } from 'jotai';
import { renderToStaticMarkup } from 'react-dom/server';

import { showToastAtom } from './toastAtoms';
import { ToastViewport } from './ToastViewport';

test('서버 첫 렌더부터 빈 상태 안내 영역이 존재한다', () => {
  const html = renderToStaticMarkup(
    <Provider>
      <ToastViewport />
    </Provider>,
  );
  assert.match(html, /role="status"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, />\s*<\/div>$/);
});

test('초기 안내가 있어도 메시지를 먼저 채운 live region을 삽입하지 않는다', () => {
  const store = createStore();
  store.set(showToastAtom, '첫 안내');
  const html = renderToStaticMarkup(
    <Provider store={store}>
      <ToastViewport />
    </Provider>,
  );
  assert.match(html, /role="status"/);
  assert.ok(!html.includes('첫 안내'));
});
