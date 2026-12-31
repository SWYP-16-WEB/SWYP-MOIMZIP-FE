import { KAKAO_JAVASCRIPT_KEY } from './kakao';

const REQUEST_TIMEOUT = 10 * 1000;

export type KakaoPlace = {
  id: string;
  place_name: string;
  road_address_name: string;
  address_name: string;
};

type KakaoSearchStatus = 'OK' | 'ZERO_RESULT' | 'ERROR';

interface KakaoPlacesService {
  keywordSearch: (
    keyword: string,
    callback: (places: KakaoPlace[], status: KakaoSearchStatus) => void,
  ) => void;
}

interface KakaoMapsSdk {
  load: (callback: () => void) => void;
  services: { Places: new () => KakaoPlacesService };
}

declare global {
  interface Window {
    // 카카오톡 공유 SDK(window.Kakao)와 다른 전역 객체입니다.
    kakao?: { maps?: KakaoMapsSdk };
  }
}

let mapsPromise: Promise<KakaoMapsSdk> | null = null;

const createMapsPromise = () =>
  new Promise<KakaoMapsSdk>((resolve, reject) => {
    const script = document.createElement('script');
    const handleFail = () => {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error('Kakao Maps SDK is unavailable'));
    };
    const timer = window.setTimeout(handleFail, REQUEST_TIMEOUT);
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(KAKAO_JAVASCRIPT_KEY)}&libraries=services&autoload=false`;
    script.async = true;
    script.onerror = handleFail;
    script.onload = () => {
      const maps = window.kakao?.maps;
      if (!maps) return handleFail();
      maps.load(() => {
        window.clearTimeout(timer);
        resolve(maps);
      });
    };
    document.head.append(script);
  });

// 장소 검색을 쓸 때만 SDK를 불러옵니다. 실패하면 다음 호출에서 다시 불러옵니다.
export const loadKakaoMaps = () => {
  if (!KAKAO_JAVASCRIPT_KEY) return Promise.reject(new Error('Kakao JavaScript key is missing'));
  mapsPromise ??= createMapsPromise().catch((error: unknown) => {
    mapsPromise = null;
    throw error;
  });
  return mapsPromise;
};

export const searchKakaoPlaces = async (keyword: string) => {
  const maps = await loadKakaoMaps();
  return new Promise<KakaoPlace[]>((resolve, reject) => {
    // SDK가 응답을 돌려주지 않으면 화면이 계속 비어 있으므로 시간을 제한합니다.
    const timer = window.setTimeout(
      () => reject(new Error('Kakao place search timed out')),
      REQUEST_TIMEOUT,
    );
    new maps.services.Places().keywordSearch(keyword, (places, status) => {
      window.clearTimeout(timer);
      if (status === 'ERROR') return reject(new Error('Kakao place search failed'));
      resolve(status === 'OK' ? places : []);
    });
  });
};
