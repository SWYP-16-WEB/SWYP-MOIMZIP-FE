import type { GaEventName, GaEventParams } from './events';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// 측정 ID는 운영 배포 환경변수에만 넣습니다. 비어 있으면 스크립트를 불러오지 않고 이벤트도 보내지 않습니다.
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? '';
export const GA_SCRIPT_URL = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

// Vercel 운영(production) 배포가 아니면(로컬·preview) 항상 debug_mode로 보내 일반 보고서에서 빠지게 합니다.
const IS_PRODUCTION_DEPLOY = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production';
// 검수용: 주소에 ?ga_debug=1을 붙이면 탭을 닫을 때까지(sessionStorage) debug_mode로 보냅니다. ?ga_debug=0으로 끕니다.
const DEBUG_QUERY = 'ga_debug';
const DEBUG_STORAGE_KEY = 'moimzip:ga-debug';

// 화면 코드보다 먼저 실행되도록 루트 레이아웃에서 beforeInteractive로 넣는 초기화 코드입니다.
// - gtag.js는 배열이 아니라 arguments 객체를 받아야 명령으로 인식하므로 Google 기본 코드 형태를 그대로 씁니다.
// - debug_mode는 false로 보내도 켜진 것으로 처리되므로, 켤 때만 넣습니다.
// - 저장 공간을 쓸 수 없는 환경(사파리 비공개 모드 등)에서는 현재 주소의 쿼리만 봅니다.
export const GTAG_INIT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
window.gtag = function gtag() { window.dataLayer.push(arguments); };
window.gtag('js', new Date());
(function () {
  var query = new URLSearchParams(window.location.search).get(${JSON.stringify(DEBUG_QUERY)});
  var debug = ${JSON.stringify(!IS_PRODUCTION_DEPLOY)} || query === '1';
  try {
    if (query === '1') window.sessionStorage.setItem(${JSON.stringify(DEBUG_STORAGE_KEY)}, '1');
    if (query === '0') window.sessionStorage.removeItem(${JSON.stringify(DEBUG_STORAGE_KEY)});
    debug = debug || window.sessionStorage.getItem(${JSON.stringify(DEBUG_STORAGE_KEY)}) === '1';
  } catch (error) {}
  window.gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)}, debug ? { debug_mode: true } : {});
})();
`;

// 명세표의 이벤트명·매개변수만 보낼 수 있습니다. 측정 ID가 없으면(로컬·개발) 아무것도 보내지 않습니다.
export const trackEvent = <Name extends GaEventName>(name: Name, params: GaEventParams[Name]) => {
  if (!GA_MEASUREMENT_ID) return;
  window.gtag?.('event', name, params);
};
