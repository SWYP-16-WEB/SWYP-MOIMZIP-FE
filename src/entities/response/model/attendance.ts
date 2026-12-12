import type { ListCardTone } from '@/shared/ui';

import type { Attendance } from './types';

// 참석 상태별 표시 문구와 카드·뱃지 색상 (Figma 4-2 Status_Attending·Status_Declined)
export const ATTENDANCE_META: Record<Attendance, { label: string; tone: ListCardTone }> = {
  ATTENDING: { label: '참석', tone: 'lime' },
  DECLINED: { label: '불참석', tone: 'secondary' },
};

export const ATTENDANCES = ['ATTENDING', 'DECLINED'] as const satisfies readonly Attendance[];
