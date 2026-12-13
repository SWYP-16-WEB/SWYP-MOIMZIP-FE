export type InvitationCardSize = 'large' | 'small';

export const INVITATION_CARD_STYLES = {
  large: {
    withPhoto: {
      padding: 'px-[8.974cqw] pt-[11.538cqw]',
      photo: 'aspect-[234/138] rounded-[2.564cqw]',
      photoGap: { withDetail: 'mt-[3.077cqw]', withoutDetail: 'mt-[9.487cqw]' },
      message: 'body-sb-16',
      highlight: '',
      detail: 'mt-[2.564cqw] caption-rg-12',
    },
    withoutPhoto: {
      padding: 'px-[7.692cqw]',
      paddingTop: { withDetail: 'pt-[23.077cqw]', withoutDetail: 'pt-[30.769cqw]' },
      message: 'title-sb-20',
      highlight: '',
      detail: 'mt-[6.41cqw] body-md-14',
    },
    edited: 'caption-rg-12',
  },
  small: {
    withPhoto: {
      padding: 'px-[7.692cqw] pt-[5.128cqw]',
      photo: 'aspect-[144/88] rounded-[2.564cqw]',
      photoGap: { withDetail: 'mt-[2.564cqw]', withoutDetail: 'mt-[3.846cqw]' },
      message: 'caption-rg-10',
      highlight: 'font-semibold',
      detail: 'caption-rg-10',
    },
    withoutPhoto: {
      padding: 'px-[5.128cqw]',
      paddingTop: { withDetail: 'pt-[14.103cqw]', withoutDetail: 'pt-[16.667cqw]' },
      message: 'body-md-14',
      highlight: 'font-bold',
      // small·사진 없음의 참가비 시안이 없어 caption-rg-12로 둡니다.
      detail: 'mt-[2.564cqw] caption-rg-12',
    },
    edited: 'caption-rg-10',
  },
} as const;
