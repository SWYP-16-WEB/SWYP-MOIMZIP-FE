import { axiosInstance } from '@/shared/api/axiosInstance';

import type { GuestInvitation } from '../model/invitation';

export const invitationQueryKey = (shareCode: string) => ['invitations', shareCode] as const;

export const getInvitation = async (shareCode: string): Promise<GuestInvitation> => {
  const { data } = await axiosInstance.get<GuestInvitation>(
    `/v1/invitations/${encodeURIComponent(shareCode)}`,
  );
  return data;
};
