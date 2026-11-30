'use client';

import { create } from 'zustand';

interface ProviderStore {
  activeProvider: string;
  setActiveProvider: (provider: string) => void;
}

export const useProviderStore = create<ProviderStore>((set) => ({
  activeProvider: 'valorafilm',
  setActiveProvider: (provider) => set({ activeProvider: provider }),
}));
