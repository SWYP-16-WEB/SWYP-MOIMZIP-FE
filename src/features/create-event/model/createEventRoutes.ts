import type { ROUTES } from '@/shared/config/routes';

// 생성 미리보기 ↔ 리마인드 화면에서 허용한 진입 정보만 이어갑니다.
export const getCreateEventReturnPath = (
  route: typeof ROUTES.createPreview | typeof ROUTES.createReminder,
  from: string | null,
) => (from === 'checklist' ? `${route}?from=checklist` : route);
