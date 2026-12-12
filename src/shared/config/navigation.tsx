import { CalendarIcon, HomeIcon } from '@/shared/assets';

import { ROUTES } from './routes';

export const MEMBER_NAV_ITEMS = [
  { href: ROUTES.memberHome, label: '홈', icon: <HomeIcon /> },
  { href: ROUTES.myEvents, label: '내 모임', icon: <CalendarIcon /> },
] as const;
