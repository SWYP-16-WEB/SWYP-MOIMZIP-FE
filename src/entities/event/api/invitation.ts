import type { AxiosRequestConfig } from 'axios';

import { axiosInstance } from '@/shared/api/axiosInstance';

import type { GuestInvitation } from '../model/invitation';

export const invitationQueryKey = (shareCode: string) => ['invitations', shareCode] as const;

// config로 브라우저에서는 요청 취소용 signal을, 서버에서는 백엔드 주소(baseURL)와 제한 시간을 넘깁니다.
export const getInvitation = async (
  shareCode: string,
  config?: AxiosRequestConfig,
): Promise<GuestInvitation> => {
  const { data } = await axiosInstance.get<GuestInvitation>(
    `/v1/invitations/${encodeURIComponent(shareCode)}`,
    config,
  );
  return data;
};
