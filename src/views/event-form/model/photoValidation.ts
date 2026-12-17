import { isAxiosError } from 'axios';

import { isApiError } from '@/shared/api/apiError';

const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
export const PHOTO_ERROR_MESSAGE =
  'JPG, JPEG, PNG, WEBP 형식의 5MB 이하 사진만 업로드할 수 있어요.';

export const getPhotoError = ({ name, type, size }: Pick<File, 'name' | 'type' | 'size'>) => {
  return /\.(heic|heif)$/i.test(name) ||
    !PHOTO_TYPES.has(type) ||
    size === 0 ||
    size > MAX_PHOTO_SIZE
    ? PHOTO_ERROR_MESSAGE
    : '';
};

export const PHOTO_FILE_ERROR_CODES = ['FILE_TOO_LARGE', 'UNSUPPORTED_FILE_TYPE'];
export const PHOTO_UNAVAILABLE_MESSAGE =
  '사진 업로드 기능이 일시적으로 불안정해요. 잠시 후 다시 시도해 주세요.';

// 업로드 주소 발급(API-19)은 ApiError로, S3 PUT은 AxiosError로 실패합니다. 확정 문구가 없는 실패는 빈 문자열입니다.
export const getPhotoUploadErrorMessage = (error: unknown) => {
  if (isApiError(error) && PHOTO_FILE_ERROR_CODES.includes(error.code ?? ''))
    return PHOTO_ERROR_MESSAGE;
  const status = isApiError(error)
    ? error.status
    : isAxiosError(error)
      ? error.response?.status
      : null;
  return status === 503 ? PHOTO_UNAVAILABLE_MESSAGE : '';
};
