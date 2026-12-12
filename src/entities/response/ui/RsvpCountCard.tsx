import { cn } from '@/shared/utils/cn';

interface RsvpCountCardProps {
  label: string;
  count: number;
  className?: string;
}

// 응답 집계 카드 (Figma 4-2 StatusCard). `<dl>` 안에 두고, 라벨(dt)과 인원(dd)을 한 쌍으로 읽게 합니다.
export const RsvpCountCard = ({ label, count, className }: RsvpCountCardProps) => (
  <div
    className={cn(
      'flex h-[8.2rem] flex-col items-center rounded-[1rem] bg-brand-primary/10 pt-[1.3rem] text-center text-text-white',
      className,
    )}
  >
    <dt className='body-md-14'>{label}</dt>
    <dd className='mt-[0.7rem] title-sb-20'>{count}명</dd>
  </div>
);
