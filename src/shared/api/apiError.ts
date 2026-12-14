import { isAxiosError } from 'axios';

export interface ApiFieldError {
  field: string;
  message: string;
}

// 서버 에러 응답 본문 { code, message, errors? } (API 명세 「에러 응답」)
interface ApiErrorBody {
  code: string;
  message: string;
  errors?: ApiFieldError[];
}

// 화면은 HTTP 상태가 아니라 code로 처리를 나눕니다.
// 서버 응답이 없거나(네트워크 오류·타임아웃) 본문이 명세 형태가 아니면 code는 null입니다.
export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;
  readonly errors: ApiFieldError[];

  constructor({
    status,
    code,
    message,
    errors,
  }: {
    status: number | null;
    code: string | null;
    message: string;
    errors: ApiFieldError[];
  }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

const hasApiErrorBody = (data: unknown): data is ApiErrorBody =>
  typeof data === 'object' &&
  data !== null &&
  typeof (data as ApiErrorBody).code === 'string' &&
  typeof (data as ApiErrorBody).message === 'string';

export const getApiErrorCode = (error: unknown) =>
  isAxiosError(error) && hasApiErrorBody(error.response?.data) ? error.response.data.code : null;

export const createApiError = (error: unknown) => {
  if (error instanceof ApiError) {
    return error;
  }

  if (!isAxiosError(error)) {
    return new ApiError({
      status: null,
      code: null,
      message: error instanceof Error ? error.message : '알 수 없는 오류가 발생했어요.',
      errors: [],
    });
  }

  const status = error.response?.status ?? null;
  const data: unknown = error.response?.data;

  return hasApiErrorBody(data)
    ? new ApiError({
        status,
        code: data.code,
        message: data.message,
        errors: Array.isArray(data.errors) ? data.errors : [],
      })
    : new ApiError({ status, code: null, message: error.message, errors: [] });
};

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

// 로그인 세션이 없거나(UNAUTHENTICATED) 탈퇴한 회원의 세션이 남은 경우(USER_NOT_FOUND). 어떤 API에서 받아도 비회원이 된 것입니다.
const SESSION_ERROR_CODES = ['UNAUTHENTICATED', 'USER_NOT_FOUND'];

export const isSessionError = (error: unknown) =>
  isApiError(error) && error.code !== null && SESSION_ERROR_CODES.includes(error.code);
