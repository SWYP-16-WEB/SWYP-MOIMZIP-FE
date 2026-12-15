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
