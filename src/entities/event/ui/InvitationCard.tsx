import Image from 'next/image';
import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import {
  formatEventAt,
  formatFee,
  getDirectionParticle,
  splitPastTitle,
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
  const isPast = variant === 'past';
  // 참가비가 없거나 0원이면 참가비 줄을 숨깁니다. 과거형(1-3)은 참가비·정산 줄을 보여 주지 않습니다.
  const detailLines = isPast
    ? []
    : [
        { key: 'fee', text: fee ? formatFee(fee) : null },
        { key: 'settlement', text: settlementInfo },
      ].filter((line): line is { key: string; text: string } => Boolean(line.text));
  // 여백도 실제로 보여 주는 참가비·정산 줄 기준으로 정합니다.
  const hasDetail = detailLines.length > 0;
  const styles = INVITATION_CARD_STYLES[size];
  const layout = hasPhoto ? styles.withPhoto : styles.withoutPhoto;
  // 작은 카드에 사진이 있으면 문장을 한 덩어리로 줄바꿈하고, 나머지는 제목·일시·장소를 한 줄씩 둡니다.
  const isInline = size === 'small' && hasPhoto;
  const lineClassName = isInline ? 'inline' : 'block';
  const highlightClassName = layout.highlight;
  // 과거형(1-3)은 시안처럼 제목 앞부분(이름)만 강조하고, 초대 문구는 제목 전체를 강조합니다.
  const titleParts = isPast ? splitPastTitle(title) : { highlight: title, rest: '' };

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
          {/* 모임 유형은 2-1 상단 문구에만 쓰고 카드에는 제목만 보여 줍니다. */}
          <Highlight className={highlightClassName}>{titleParts.highlight}</Highlight>
          {titleParts.rest}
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

      {hasDetail ? (
        <p className={cn('w-full', layout.detail)}>
          {detailLines.map(({ key, text }) => (
            <span key={key} className='block'>
              {text}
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
