// 카카오 JavaScript 키만 사용합니다. REST API 키·Admin 키는 브라우저에 넣지 않습니다.
export const KAKAO_JAVASCRIPT_KEY = process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY?.trim() ?? '';
export const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';

export interface KakaoFeedMessage {
  objectType: 'feed';
  content: {
    title: string;
    imageUrl: string;
    imageWidth?: number;
    imageHeight?: number;
    link: { mobileWebUrl: string; webUrl: string };
  };
}

interface KakaoSdk {
  init: (key: string) => void;
  isInitialized: () => boolean;
  Share: { sendDefault: (message: KakaoFeedMessage) => void };
}

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

// 공유 버튼의 사용자 동작 안에서 동기 호출해 브라우저의 팝업 차단을 피합니다.
export const sendKakaoFeed = (message: KakaoFeedMessage) => {
  const kakao = window.Kakao;
  if (!KAKAO_JAVASCRIPT_KEY || !kakao) throw new Error('Kakao SDK is unavailable');
  if (!kakao.isInitialized()) kakao.init(KAKAO_JAVASCRIPT_KEY);
  kakao.Share.sendDefault(message);
};
