import { create } from 'zustand';

import { getBusinessProfile } from '@/src/db/repository';
import type { BusinessProfile } from '@/src/types/invoice';

type AppStore = {
  ready: boolean;
  businessProfile: BusinessProfile | null;
  dataVersion: number;
  setReady: (value: boolean) => void;
  loadBusinessProfile: (userId: string) => void;
  clearUserData: () => void;
  notifyDataChanged: () => void;
};

export const useAppStore = create<AppStore>((set) => ({
  ready: false,
  businessProfile: null,
  dataVersion: 0,
  setReady: (value) => set({ ready: value }),
  loadBusinessProfile: (userId) =>
    set({
      businessProfile: getBusinessProfile(userId) ?? null,
    }),
  clearUserData: () =>
    set({
      businessProfile: null,
    }),
  notifyDataChanged: () =>
    set((state) => ({
      dataVersion: state.dataVersion + 1,
    })),
}));
