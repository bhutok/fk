'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ProviderStore {
  activeProvider: string;
  setActiveProvider: (provider: string) => void;
}

export const useProviderStore = create<ProviderStore>()(
  persist(
    (set) => ({
      activeProvider: 'valorafilm',
      setActiveProvider: (provider) => set({ activeProvider: provider }),
    }),
    { name: 'filmku-provider' }
  )
);
