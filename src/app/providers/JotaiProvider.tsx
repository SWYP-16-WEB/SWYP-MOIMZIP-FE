'use client';

import { Provider } from 'jotai';
import type { ReactNode } from 'react';

import { ToastViewport } from '@/shared/ui';

interface JotaiProviderProps {
  children: ReactNode;
}

export const JotaiProvider = ({ children }: JotaiProviderProps) => (
  <Provider>
    {children}
    <ToastViewport />
  </Provider>
);
