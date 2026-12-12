import { CalendarIcon, CheckIcon, HomeIcon, NotificationIcon } from '@/shared/assets';
import { FooterNav } from '@/shared/ui';

// 디자인 QA용 임시 화면입니다. 하단 탭으로 공용 컴포넌트와 구현한 화면을 오가며 확인합니다.
const QA_TABS = [
  { href: '/qa', label: '공용 컴포넌트', icon: <HomeIcon /> },
  { href: '/qa/reminder', label: '2-3 리마인드 설정', icon: <NotificationIcon /> },
  { href: '/qa/invitation', label: '3-2-5 대표 사진 첨부', icon: <CalendarIcon /> },
  { href: '/qa/checklist', label: '7-1 AI 체크리스트', icon: <CheckIcon /> },
] as const;

export default function QaLayout({ children }: LayoutProps<'/qa'>) {
  return (
    <>
      {/* 하단 고정 탭이 화면 아래 내용을 가리지 않도록 여백을 둡니다. */}
      <div className='flex flex-1 flex-col pb-[8rem]'>{children}</div>
      <div className='fixed-center bottom-[max(2rem,env(safe-area-inset-bottom))] z-50 flex justify-center'>
        <FooterNav items={QA_TABS} aria-label='QA 화면 이동' />
      </div>
    </>
  );
}
