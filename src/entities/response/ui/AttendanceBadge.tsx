import { ListCardBadge } from '@/shared/ui';

import { ATTENDANCE_META } from '../model/attendance';
import type { Attendance } from '../model/types';

interface AttendanceBadgeProps {
  attendance: Attendance;
  className?: string;
}

export const AttendanceBadge = ({ attendance, className }: AttendanceBadgeProps) => {
  const { label, tone } = ATTENDANCE_META[attendance];
  return (
    <ListCardBadge tone={tone} className={className}>
      {label}
    </ListCardBadge>
  );
};
