import { create } from 'zustand';

export type ControlMode = 'volume' | 'filter' | 'interval';

interface SoundState {
  id: string;
  active: boolean;
  volume: number;
  tone: number;     // 0 to 1 (Filter)
  interval: number; // 5s to 60s
}

interface CodeFMStore {
  mode: ControlMode;
  setMode: (mode: ControlMode) => void;
  activeSounds: Record<string, SoundState>;
  toggleSound: (id: string) => void;
  updateSoundState: (id: string, data: Partial<SoundState>) => void;
}

export const useStore = create<CodeFMStore>((set) => ({
  mode: 'volume',
  setMode: (mode) => set({ mode }),
  activeSounds: {},
  toggleSound: (id) => set((state) => ({
    activeSounds: {
      ...state.activeSounds,
      [id]: {
        id,
        active: !state.activeSounds[id]?.active,
        volume: state.activeSounds[id]?.volume ?? 0.5,
        tone: state.activeSounds[id]?.tone ?? 0.5,
        interval: state.activeSounds[id]?.interval ?? 30,
      }
    }
  })),
  updateSoundState: (id, data) => set((state) => ({
    activeSounds: {
      ...state.activeSounds,
      [id]: { ...state.activeSounds[id], ...data }
    }
  })),
}));