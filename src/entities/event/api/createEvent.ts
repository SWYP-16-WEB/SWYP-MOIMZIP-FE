import { axiosInstance } from '@/shared/api/axiosInstance';

import type { CreateEventRequest, CreateEventResult } from '../model/createEvent';

// API-01 이벤트 생성 (POST /api/v1/events). CSRF 처리는 공용 인스턴스가 담당합니다.
// 자동 재시도하지 않으며 세션 만료를 비회원 생성으로 바꾸지 않습니다.
export const createEvent = (request: CreateEventRequest): Promise<CreateEventResult> =>
  axiosInstance.post<CreateEventResult>('/v1/events', request).then(({ data }) => data);
