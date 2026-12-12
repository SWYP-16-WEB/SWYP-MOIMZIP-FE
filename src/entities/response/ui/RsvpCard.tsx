import { ListCard } from '@/shared/ui';

import { ATTENDANCE_META } from '../model/attendance';
import type { Rsvp } from '../model/types';

interface RsvpCardProps {
  rsvp: Rsvp;
}

export const RsvpCard = ({ rsvp: { name, email, attendance } }: RsvpCardProps) => {
  const { label, tone } = ATTENDANCE_META[attendance];
  return <ListCard title={name} description={email ?? '-'} badge={label} tone={tone} />;
};
