import { create } from 'zustand';

import type { GachaStat, ItemRarity } from '@/domain/types';

export type RevealKind = 'rolled' | 'upgraded' | 'destroyed' | 'gift';

export interface Reveal {
  kind: RevealKind;
  itemId: string;
  rarity: ItemRarity;
  stat: GachaStat;
  percent: number;
  /** Streak milestone gifts can come with free draws. */
  bonusDraws?: number;
  /** Streak day that unlocked a gift. */
  milestoneDays?: number;
  /** A preview built on the client. Nothing was written to the save. */
  preview?: boolean;
}

interface RevealState {
  reveal: Reveal | null;
  show: (reveal: Reveal) => void;
  close: () => void;
}

/** One reveal at a time, shown by RevealHost above every screen. */
export const useRevealStore = create<RevealState>((set) => ({
  reveal: null,
  show: (reveal) => set({ reveal }),
  close: () => set({ reveal: null }),
}));
