// API-19 → S3 업로드 연동 전 사진 목업. API-05에는 파일 대신 이 키만 전달합니다.
const photos = new Map<string, string>();

export const uploadEventPhoto = (file: File): Promise<{ photoKey: string; photoUrl: string }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error('사진을 읽지 못했습니다.'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('사진을 읽지 못했습니다.'));
        return;
      }
      const photoKey = `mock-photo-${crypto.randomUUID()}`;
      photos.set(photoKey, reader.result);
      resolve({ photoKey, photoUrl: reader.result });
    };
    reader.readAsDataURL(file);
  });

export const getMockEventPhotoUrl = (photoKey: string | null) =>
  photoKey ? (photos.get(photoKey) ?? null) : null;
