import type { ReactNode } from 'react';

// 7-1은 그라디언트 빛이 없는 단색 시안입니다. 다른 화면의 공통 배경은 유지합니다.
export const ChecklistSurface = ({ children }: { children: ReactNode }) => (
  <div className='screen-bg-plain flex min-h-dvh flex-col'>{children}</div>
);
