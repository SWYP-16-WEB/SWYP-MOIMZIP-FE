import { type KakaoFeedMessage, sendKakaoFeed } from '@/shared/sdk/kakao';
import { copyText } from '@/shared/utils/copyText';

export interface InvitationShareData {
  url: string;
  title: string;
  photoUrl?: string | null;
}

export type InvitationShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

// 크기를 넘기지 않으면 카카오가 썸네일을 1:1로 가운데만 잘라 보여 줍니다(BUG-019).
// 사진 첨부 여부와 관계없이 2:1로 표시하도록 항상 함께 보냅니다.
const SHARE_IMAGE_SIZE = { imageWidth: 800, imageHeight: 400 };
// 카카오는 같은 이미지 주소의 정보를 한동안 저장해 둡니다. 기본 이미지를 바꾸거나 표시 크기를 바꾸면 버전을 올립니다.
const DEFAULT_SHARE_IMAGE_PATH = '/images/og-image.png?v=2';

// 카카오 서버가 읽을 수 있는 원격 사진만 사용합니다. 임시 blob·data URL은 기본 OG 이미지로 대체합니다.
export const createInvitationShareMessage = ({
  url,
  title,
  photoUrl,
}: InvitationShareData): KakaoFeedMessage => {
  const link = new URL(url);
  if (link.protocol !== 'https:' && link.protocol !== 'http:') throw new Error('Invalid share URL');
  let imageUrl = new URL(DEFAULT_SHARE_IMAGE_PATH, link.origin).href;
  if (photoUrl) {
    try {
      const photo = new URL(photoUrl, photoUrl.startsWith('/') ? link.origin : undefined);
      if (photo.protocol === 'https:' || photo.protocol === 'http:') imageUrl = photo.href;
    } catch {
      // 유효하지 않은 사진 주소도 기본 OG 이미지로 공유합니다.
    }
  }
  return {
    objectType: 'feed',
    content: {
      title,
      imageUrl,
      ...SHARE_IMAGE_SIZE,
      link: { mobileWebUrl: link.href, webUrl: link.href },
    },
  };
};

// shared는 SDK 호출만, feature는 초대장 공유 메시지 구성을 담당합니다.
// SDK 호출 완료는 전송 완료가 아닙니다. 공유 취소·수신 여부를 성공 토스트로 알리지 않습니다.
export const shareInvitation = async (
  data: InvitationShareData,
): Promise<InvitationShareOutcome> => {
  try {
    sendKakaoFeed(createInvitationShareMessage(data));
    return 'shared';
  } catch {
    return 'failed';
  }
};

// 이 브라우저가 OS 기본 공유 화면(Web Share API)으로 이 내용을 공유할 수 있는지 확인합니다.
export const canShareNatively = (data: ShareData) =>
  typeof navigator !== 'undefined' &&
  typeof navigator.share === 'function' &&
  (!navigator.canShare || navigator.canShare(data));

// OS 기본 공유 화면을 엽니다. 지원하지 않는 브라우저(일부 인앱·데스크톱)이거나 호출이 거부되면 링크를 복사합니다.
// 사용자가 공유 화면을 닫은 경우(AbortError)와 거부된 뒤 복사도 안 된 경우는 안내 없이 끝냅니다.
export const shareInvitationNatively = async ({
  url,
  title,
}: Pick<InvitationShareData, 'url' | 'title'>): Promise<InvitationShareOutcome> => {
  const data = { url, title };
  try {
    if (canShareNatively(data)) {
      await navigator.share(data);
      return 'shared';
    }
    return (await copyText(url)) ? 'copied' : 'failed';
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
    return (await copyText(url)) ? 'copied' : 'cancelled';
  }
};
