import Image from 'next/image';

import { ROUTES } from '@/shared/config/routes';
import { ListCard } from '@/shared/ui';

import { EVENT_STATUS_META, type EventSummary } from '../model/eventSummary';
import { EVENT_TYPE_META } from '../model/eventTypeMeta';
import { formatEventDate } from '../model/formatInvitation';

interface EventCardProps {
  event: EventSummary;
  className?: string;
}

export const EventCard = ({
  event: { eventId, eventType, title, eventAt, status },
  className,
}: EventCardProps) => {
  const { label, tone } = EVENT_STATUS_META[status];

  return (
    <ListCard
      title={title}
      description={formatEventDate(eventAt)}
      badge={label}
      tone={tone}
      leading={
        <Image
          src={EVENT_TYPE_META[eventType].image}
          alt=''
          sizes='43px'
          className='size-[4.275rem] object-contain'
        />
      }
      href={ROUTES.event(String(eventId))}
      className={className}
    />
  );
};
