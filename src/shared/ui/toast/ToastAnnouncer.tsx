import { useEffect, useState } from 'react';

interface ToastAnnouncerProps {
  toastId?: symbol;
  message?: string;
  hidden?: boolean;
}

// 시각 표시와 분리해 앱 첫 렌더부터 빈 안내 영역을 유지합니다.
export const ToastAnnouncer = ({ toastId, message, hidden }: ToastAnnouncerProps) => {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    let announceFrame = 0;
    // 새 영역이 먼저 렌더링된 뒤 내용을 바꾸고, 같은 문구의 재호출도 안내합니다.
    const clearFrame = requestAnimationFrame(() => {
      setAnnouncement('');
      announceFrame = requestAnimationFrame(() => setAnnouncement(message ?? ''));
    });
    return () => {
      cancelAnimationFrame(clearFrame);
      cancelAnimationFrame(announceFrame);
    };
  }, [toastId, message]);

  return (
    <div
      role='status'
      aria-live='polite'
      aria-atomic='true'
      aria-hidden={hidden || undefined}
      className='sr-only'
    >
      {announcement}
    </div>
  );
};
