import { axiosInstance } from '@/shared/api/axiosInstance';

import type { Attendance } from '../model/types';

// API-07 참석 응답 요청 본문. 이메일은 선택이라 넣지 않았으면 null로 보냅니다.
export interface SubmitRsvpRequest {
  name: string;
  attendance: Attendance;
  email: string | null;
}

export const submitRsvp = async (shareCode: string, request: SubmitRsvpRequest): Promise<void> => {
  await axiosInstance.post(`/v1/invitations/${encodeURIComponent(shareCode)}/rsvps`, request);
};
