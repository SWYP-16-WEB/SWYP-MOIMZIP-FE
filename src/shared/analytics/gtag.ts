import type { GaEventName, GaEventParams } from './events';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    // gtag.js가 로드되면 만드는 전역 객체입니다. 로드 여부만 확인합니다.
    google_tag_manager?: unknown;
    // Google 태그의 공유 이벤트 매개변수가 읽는 값입니다. 꺼질 때는 false 대신 생략합니다.
    moimzipGaDebugMode?: true;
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

// config와 개별 이벤트 모두 현재 주소·탭의 저장값으로 디버그 여부를 판단합니다.
const hasDebugMode = () => {
  const query = new URLSearchParams(window.location.search).get(DEBUG_QUERY);
  let storedDebug = false;
  try {
    if (query === '1') window.sessionStorage.setItem(DEBUG_STORAGE_KEY, '1');
    if (query === '0') window.sessionStorage.removeItem(DEBUG_STORAGE_KEY);
    storedDebug = window.sessionStorage.getItem(DEBUG_STORAGE_KEY) === '1';
  } catch {
    // 저장소를 쓸 수 없어도 현재 주소와 배포 환경으로 판단합니다.
  }
  const debug = !IS_PRODUCTION_DEPLOY || query === '1' || (query !== '0' && storedDebug);
  window.moimzipGaDebugMode = debug ? true : undefined;
  return debug;
};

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
    debug = debug || (query !== '0' && window.sessionStorage.getItem(${JSON.stringify(DEBUG_STORAGE_KEY)}) === '1');
  } catch (error) {}
  // Google 태그의 공유 이벤트 설정에서도 초기 페이지부터 같은 판단을 사용합니다.
  window.moimzipGaDebugMode = debug ? true : undefined;
  // config 상속과 별개로 공유 이벤트 설정 연결이 필요합니다.
  if (debug) window.gtag('set', { debug_mode: true });
  window.gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)}, debug ? { debug_mode: true } : {});
})();
`;

// 명세표의 이벤트명·매개변수만 보낼 수 있습니다. 측정 ID가 없으면(로컬·개발) 아무것도 보내지 않습니다.
export const trackEvent = <Name extends GaEventName>(name: Name, params: GaEventParams[Name]) => {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined') return;
  try {
    const debugParams = hasDebugMode() ? { debug_mode: true } : {};
    window.gtag?.('event', name, { ...params, ...debugParams });
  } catch {
    // 분석 도구의 오류가 저장·복사·외부 링크 이동을 막지 않게 합니다.
  }
};

// 경로 이동 page_view입니다. 자동 수집에는 debug_mode가 붙지 않아 코드에서 직접 보냅니다. (PageViewTracker에서만 호출)
// 태그가 로드되기 전에 이동하면 태그의 첫 page_view가 이동한 주소로 나가므로, 중복되지 않게 보내지 않습니다.
export const trackPageView = (previousUrl: string) => {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || !window.google_tag_manager) return;
  try {
    const debugParams = hasDebugMode() ? { debug_mode: true } : {};
    window.gtag?.('event', 'page_view', {
      page_location: window.location.href,
      page_referrer: previousUrl,
      ...debugParams,
    });
  } catch {
    // 분석 도구의 오류가 화면 이동을 막지 않게 합니다.
  }
};
