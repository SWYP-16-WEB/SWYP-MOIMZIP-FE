import Image from 'next/image';
import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import {
  formatEventAt,
  formatFee,
  getDirectionParticle,
  getEventTypeLabel,
} from '../model/formatInvitation';
import type { Invitation } from '../model/invitation';
import type { InvitationCardSize } from './invitationCardStyles';
import { INVITATION_CARD_STYLES } from './invitationCardStyles';

type InvitationCardVariant = 'invitation' | 'past';

interface InvitationCardProps {
  invitation: Invitation;
  size?: InvitationCardSize;
  // past: 완료된 이벤트(1-3)의 과거형 문구
  variant?: InvitationCardVariant;
  // past에서 "총 N명이 함께했어요."로 보여 줄 참석 인원입니다.
  attendeeCount?: number;
  className?: string;
}

interface HighlightProps {
  className?: string;
  children: ReactNode;
}

const Highlight = ({ className, children }: HighlightProps) => (
  <strong className={cn('font-[inherit] text-brand-secondary', className)}>{children}</strong>
);

export const InvitationCard = ({
  invitation,
  size = 'large',
  variant = 'invitation',
  attendeeCount,
  className,
}: InvitationCardProps) => {
  const { title, eventAt, place, photoUrl, fee, settlementInfo, edited } = invitation;
  const hasPhoto = photoUrl !== null;
  const detailLines = [fee ? formatFee(fee) : null, settlementInfo].filter((line): line is string =>
    Boolean(line),
  );
  const hasDetail = detailLines.length > 0;
  const styles = INVITATION_CARD_STYLES[size];
  const layout = hasPhoto ? styles.withPhoto : styles.withoutPhoto;
  const isPast = variant === 'past';
  // 참가비가 없거나 0원이면 참가비 줄을 숨깁니다.
  // 작은 카드에 사진이 있으면 문장을 한 덩어리로 줄바꿈하고, 나머지는 제목·일시·장소를 한 줄씩 둡니다.
  const isInline = size === 'small' && hasPhoto;
  const lineClassName = isInline ? 'inline' : 'block';
  const highlightClassName = layout.highlight;

  const paddingTop =
    'paddingTop' in layout
      ? hasDetail
        ? layout.paddingTop.withDetail
        : layout.paddingTop.withoutDetail
      : '';
  const photoGap =
    'photoGap' in layout
      ? typeof layout.photoGap === 'string'
        ? layout.photoGap
        : hasDetail
          ? layout.photoGap.withDetail
          : layout.photoGap.withoutDetail
      : '';

  return (
    <div
      className={cn(
        'flex w-full flex-col items-center text-center break-keep text-bg-primary',
        layout.padding,
        paddingTop,
        className,
      )}
    >
      {hasPhoto ? (
        <div
          className={cn(
            'relative w-full shrink-0 overflow-hidden border-[0.15rem] border-brand-primary',
            styles.withPhoto.photo,
          )}
        >
          <Image src={photoUrl} alt='' fill unoptimized sizes='60vw' className='object-cover' />
        </div>
      ) : null}

      <p className={cn('w-full', layout.message, photoGap)}>
        <span className={lineClassName}>
          <Highlight className={highlightClassName}>{title}</Highlight>의{' '}
          {getEventTypeLabel(invitation)}
        </span>{' '}
        <span className={lineClassName}>
          <Highlight className={highlightClassName}>{formatEventAt(eventAt)}</Highlight>
        </span>{' '}
        <span className={lineClassName}>
          <Highlight className={highlightClassName}>{place}</Highlight>
          {isPast ? '에서 진행했어요.' : `${getDirectionParticle(place)} 초대할게요.`}
        </span>
        {isPast && attendeeCount !== undefined ? (
          // 시안처럼 한 줄을 비우고 참석 인원을 보여 줍니다.
          <span className='mt-[1.5em] block'>
            <Highlight className={highlightClassName}>총 {attendeeCount}명</Highlight>이 함께했어요.
          </span>
        ) : null}
      </p>

      {hasDetail && !isPast ? (
        <p className={cn('w-full', layout.detail)}>
          {detailLines.map((line) => (
            <span key={line} className='block'>
              {line}
            </span>
          ))}
        </p>
      ) : null}

      {edited ? (
        <p className={cn('mt-[2.564cqw] text-bg-primary/50', styles.edited)}>수정됨</p>
      ) : null}
    </div>
  );
};
