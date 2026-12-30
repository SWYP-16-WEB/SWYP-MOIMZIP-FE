'use client';

import { useRouter } from 'next/navigation';

import {
  AttendanceBadge,
  ATTENDANCES,
  type EventRsvps,
  getReminderAction,
  REMINDER_ACTION_LABEL,
  RsvpCard,
  RsvpCountCard,
} from '@/entities/response';
import { Footer, FooterButton, PageIntro, ResultMessage } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { RsvpDashboardHeader } from './RsvpDashboardHeader';

interface RsvpDashboardProps {
  data: EventRsvps;
  reminderHref: string;
  backHref: string;
}

interface RsvpDashboardLoadingProps {
  backHref: string;
}

export const RsvpDashboardLoading = ({ backHref }: RsvpDashboardLoadingProps) => (
  <div className='screen-bg-plain flex flex-1 flex-col'>
    <RsvpDashboardHeader backHref={backHref} />
    <main className='flex flex-1 flex-col' aria-busy='true'>
      <p role='status' className='sr-only'>
        참석 현황을 불러오는 중이에요.
      </p>
    </main>
  </div>
);

interface RsvpDashboardErrorProps {
  message: string;
  backHref: string;
  isRetrying: boolean;
  onRetry: () => void;
}

// 다시 불러와 볼 수 있는 실패(네트워크 오류·5xx·429 등). 이동이 필요한 에러는 각 view가 처리합니다.
export const RsvpDashboardError = ({
  message,
  backHref,
  isRetrying,
  onRetry,
}: RsvpDashboardErrorProps) => (
  <div className='screen-bg-plain flex flex-1 flex-col'>
    <RsvpDashboardHeader backHref={backHref} />
    <main className='flex flex-1 flex-col' aria-busy={isRetrying}>
      <ResultMessage role='alert' title={message} />
      <Footer>
        <FooterButton disabled={isRetrying} onClick={onRetry}>
          다시 불러오기
        </FooterButton>
      </Footer>
    </main>
  </div>
);

const EMPTY_MESSAGE = '아직 응답한 참석자가 없어요.\n초대장 링크를 공유해 보세요!';

export const RsvpDashboard = ({ data, reminderHref, backHref }: RsvpDashboardProps) => {
  const router = useRouter();
  const { title, attendingCount, declinedCount, rsvps } = data;
  const reminderAction = getReminderAction(data.reminderStatus, data.eventAt);
  return (
    <div className='screen-bg-plain flex h-dvh flex-col'>
      <RsvpDashboardHeader backHref={backHref} />
      <PageIntro title={`${title} 참석 현황`} />
      {/* 제목 아래와 각 블록 사이를 모두 3rem 띄웁니다. 명단만 남은 높이를 채우고 안쪽에서 스크롤합니다. */}
      <main className='relative flex min-h-0 flex-1 flex-col gap-[2rem] pt-[2rem]'>
        <section aria-label='응답 현황'>
          <dl className='grid grid-cols-2 gap-[1.6rem]'>
            <RsvpCountCard label='참석' count={attendingCount} />
            <RsvpCountCard label='불참석' count={declinedCount} />
          </dl>
        </section>

        <ul aria-label='카드 색상 안내' className='flex gap-[0.6rem]'>
          {ATTENDANCES.map((attendance) => (
            <li key={attendance} className='flex'>
              <AttendanceBadge attendance={attendance} />
            </li>
          ))}
        </ul>

        <section aria-label='응답자 명단' className='flex min-h-0 flex-1 flex-col'>
          {rsvps.length === 0 ? (
            <p className='flex flex-1 items-center justify-center py-[4rem] text-center body-md-14 break-keep whitespace-pre-line text-text-white/70'>
              {EMPTY_MESSAGE}
            </p>
          ) : (
            <div className='scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain'>
              {/* 마지막 카드가 리마인드 버튼(하단 영역 7.2rem) 위로 2rem 떨어져 올라오도록 아래 여백을 둡니다. */}
              <ul
                className={cn(
                  'flex flex-col gap-[1rem]',
                  reminderAction ? 'pb-[9.2rem]' : 'pb-[3.5rem]',
                )}
              >
                {rsvps.map((rsvp) => (
                  <li key={rsvp.rsvpId}>
                    <RsvpCard rsvp={rsvp} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {reminderAction ? (
          // 명단이 버튼 뒤로 스크롤되므로, 버튼 양옆·아래 빈 곳을 눌러도 명단이 눌리도록 하단 영역은 터치를 통과시키고 버튼만 받습니다.
          <Footer className='pointer-events-none absolute inset-x-0 bottom-0 z-40'>
            <FooterButton className='pointer-events-auto' onClick={() => router.push(reminderHref)}>
              {REMINDER_ACTION_LABEL[reminderAction]}
            </FooterButton>
          </Footer>
        ) : null}
      </main>
    </div>
  );
};
