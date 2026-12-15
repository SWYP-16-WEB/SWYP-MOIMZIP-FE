import axios from 'axios';

import { axiosInstance } from '@/shared/api/axiosInstance';

export type UploadedEventPhoto = { photoKey: string; photoUrl: string };
type PhotoUpload = UploadedEventPhoto & { uploadUrl: string };

// API-19 사진 업로드 주소 발급 (POST /api/v1/images), 이후 S3에 원본을 직접 PUT합니다.
export const uploadEventPhoto = (file: File, signal?: AbortSignal): Promise<UploadedEventPhoto> =>
  axiosInstance
    .post<PhotoUpload>(
      '/v1/images',
      { contentType: file.type, size: file.size },
      { signal, headers: { 'X-XSRF-TOKEN': false } },
    )
    .then(({ data }) =>
      // 서비스 쿠키·CSRF 헤더를 S3에 전달하지 않습니다. S3의 XML 오류는 서비스 ApiError로 바꾸지 않고 업로드 실패로 처리합니다.
      axios
        .put(data.uploadUrl, file, {
          headers: { 'Content-Type': file.type },
          withCredentials: false,
          signal,
        })
        .then(() => ({ photoKey: data.photoKey, photoUrl: data.photoUrl })),
    );
