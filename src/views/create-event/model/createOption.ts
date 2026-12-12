import type { AuthStatus } from '@/entities/user';
import { ROUTES } from '@/shared/config/routes';

export type CreateOption = 'preparation' | 'invitation';

export const getCreateOptionPath = (option: CreateOption | null, status: AuthStatus) => {
  if (option === 'invitation') return ROUTES.createPreview;
  if (option !== 'preparation') return null;
  if (status === 'member') return ROUTES.createChecklist;
  return status === 'guest' ? ROUTES.login : null;
};
