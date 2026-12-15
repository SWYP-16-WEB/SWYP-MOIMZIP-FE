import axios, { type InternalAxiosRequestConfig } from 'axios';

import { getCookie } from '@/shared/utils/getCookie';

import { createApiError, getApiErrorCode } from './apiError';

const XSRF_COOKIE_NAME = 'XSRF-TOKEN';
const XSRF_HEADER_NAME = 'X-XSRF-TOKEN';
const CSRF_METHODS = ['post', 'put', 'patch', 'delete'];

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  hasRetriedCsrf?: boolean;
  // 이 요청에 실어 보낸 XSRF-TOKEN 값 (쿠키가 없어 싣지 못했으면 null)
  sentXsrfToken?: string | null;
}

export const axiosInstance = axios.create({
  baseURL: '/api',
  withXSRFToken: false,
});

axiosInstance.interceptors.request.use((config: RetryableRequestConfig) => {
  const method = config.method?.toLowerCase() ?? 'get';
  const xsrfToken = CSRF_METHODS.includes(method) ? getCookie(XSRF_COOKIE_NAME) : null;

  // 403이 오면 보낸 토큰과 지금 쿠키를 비교해야 하므로, 재시도할 때도 새로 읽은 값으로 덮어씁니다.
  config.sentXsrfToken = xsrfToken;
  if (xsrfToken) {
    config.headers.set(XSRF_HEADER_NAME, xsrfToken);
  } else {
    config.headers.delete(XSRF_HEADER_NAME);
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const config = axios.isAxiosError(error)
      ? (error.config as RetryableRequestConfig | undefined)
      : undefined;
    const isCsrfInvalid = getApiErrorCode(error) === 'CSRF_TOKEN_INVALID';
    // 서버가 403 응답으로 새 XSRF-TOKEN을 발급했을 때만 다시 보냅니다. (FE·BE 합의, 기능명세서 예외처리 「인증·CSRF」)
    // 쿠키가 그대로면 다시 보내도 같은 403이므로 바로 실패로 넘깁니다.
    const currentXsrfToken = getCookie(XSRF_COOKIE_NAME);
    const hasNewXsrfToken =
      config !== undefined &&
      Boolean(currentXsrfToken) &&
      currentXsrfToken !== (config.sentXsrfToken ?? null);

    if (config && isCsrfInvalid && hasNewXsrfToken && !config.hasRetriedCsrf) {
      config.hasRetriedCsrf = true;

      return axiosInstance.request(config);
    }

    return Promise.reject(createApiError(error));
  },
);
