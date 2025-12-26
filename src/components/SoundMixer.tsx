'use client';

import { MODE_COLORS, SOUNDS } from '@/constants';
import { cn } from '../lib/utils';
import { ControlMode, useStore } from '../store/useStore';
import { SoundCard } from './SoundCard';

export default function SoundMixer() {
  const { mode, setMode } = useStore();
  const modes: ControlMode[] = ['volume', 'filter', 'interval'];

  return (
    <div className="flex flex-col items-center w-full">
      {/* 1. Mode Switcher - Centered */}
      <div className="flex bg-zinc-900/50 p-1.5 rounded-2xl border border-white/5 backdrop-blur-xl shrink-0 mb-16 md:mb-24">
        {modes.map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              'px-6 py-2.5 text-[10px] mono uppercase font-bold tracking-widest transition-all duration-500 rounded-xl',
              mode === m
                ? `${MODE_COLORS[m].bg} text-white shadow-lg ${MODE_COLORS[m].shadow}`
                : 'text-zinc-500 hover:text-white'
            )}
          >
            {m}
          </button>
        ))}
      </div>

      {/* 2. Slogan Spacer (Optional: Can be placed here for better flow) */}
      <p className="opacity-20 mono text-[8px] uppercase tracking-[0.5em] text-center mb-12">
        Crafted for deep work // Minimalist Soundscape
      </p>

      {/* 3. Grid - Now flows naturally below the switcher */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 px-4">
        {SOUNDS.map((sound) => (
          <SoundCard key={sound.id} {...sound} />
        ))}
      </div>
    </div>
  );
}
