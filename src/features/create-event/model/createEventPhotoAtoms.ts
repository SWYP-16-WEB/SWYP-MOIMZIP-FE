import { atom } from 'jotai';

// 업로드 전 사진은 같은 탭의 화면 이동 동안만 유지하며 저장소에는 넣지 않습니다.
export const createEventPhotoAtom = atom<{ file: File; url: string } | null>(null);

export const clearCreateEventPhotoAtom = atom(null, (get, set) => {
  const previous = get(createEventPhotoAtom);
  if (previous) URL.revokeObjectURL(previous.url);
  set(createEventPhotoAtom, null);
});

export const selectCreateEventPhotoAtom = atom(null, (_get, set, file: File | null) => {
  const next = file ? { file, url: URL.createObjectURL(file) } : null;
  set(clearCreateEventPhotoAtom);
  set(createEventPhotoAtom, next);
});
