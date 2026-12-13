import axios, { type InternalAxiosRequestConfig } from 'axios';

import { getCookie } from '@/shared/utils/getCookie';

import { createApiError, getApiErrorCode } from './apiError';

const XSRF_COOKIE_NAME = 'XSRF-TOKEN';
const XSRF_HEADER_NAME = 'X-XSRF-TOKEN';
const CSRF_METHODS = ['post', 'put', 'patch', 'delete'];

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  hasRetriedCsrf?: boolean;
}

export const axiosInstance = axios.create({
  baseURL: '/api',
  withXSRFToken: false,
});

axiosInstance.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase() ?? 'get';
  const xsrfToken = CSRF_METHODS.includes(method) ? getCookie(XSRF_COOKIE_NAME) : null;

  if (xsrfToken) {
    config.headers.set(XSRF_HEADER_NAME, xsrfToken);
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

    if (config && isCsrfInvalid && !config.hasRetriedCsrf) {
      config.hasRetriedCsrf = true;

      return axiosInstance.request(config);
    }

    return Promise.reject(createApiError(error));
  },
);
