const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

export const getPhotoError = ({ name, type, size }: Pick<File, 'name' | 'type' | 'size'>) => {
  if (/\.(heic|heif)$/i.test(name) || !PHOTO_TYPES.has(type)) {
    return 'jpg, png, webp 형식의 사진만 첨부할 수 있어요.';
  }
  if (size === 0 || size > MAX_PHOTO_SIZE) return '5MB 이하의 사진을 선택해주세요.';
  return '';
};
