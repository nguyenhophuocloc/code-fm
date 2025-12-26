'use client';

import { useEffect, useRef, useState } from 'react';
import { Howl } from 'howler';
import { LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getFreesoundUrl } from '@/store/freesound';
import { cn } from '@/lib/utils';
import { MODE_COLORS } from '@/constants';

interface SoundCardProps {
  id: string;
  name: string;
  icon: LucideIcon;
  query: string;
  type: 'loop' | 'periodic';
}

// Internal types for Web Audio manipulation
interface HowlerInternalSound {
  _node: AudioBufferSourceNode;
}
interface HowlerInternal extends Howl {
  _sounds: HowlerInternalSound[];
}

export const SoundCard = ({
  id,
  name,
  icon: Icon,
  query,
  type,
}: SoundCardProps) => {
  const { mode, activeSounds, toggleSound, updateSoundState } = useStore();
  const currentColor = MODE_COLORS[mode];

  const soundData = activeSounds[id];

  const howlRef = useRef<Howl | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const [loading, setLoading] = useState(false);

  /**
   * Helper: Connects the Low-pass filter to the Howler node
   */
  const setupFilter = (howl: Howl) => {
    try {
      const internalHowl = howl as HowlerInternal;
      const node = internalHowl._sounds[0]?._node;

      if (node instanceof AudioNode) {
        const ctx = Howler.ctx;
        filterRef.current = ctx.createBiquadFilter();
        filterRef.current.type = 'lowpass';

        // Initial frequency based on current store state
        const initialFreq = Math.pow(soundData?.tone ?? 0.5, 2) * 19000 + 100;
        filterRef.current.frequency.value = initialFreq;

        node.disconnect();
        node.connect(filterRef.current);
        filterRef.current.connect(ctx.destination);
      }
    } catch (e) {
      console.error('Filter connection failed:', e);
    }
  };

  /**
   * Trigger: Only fetch and initialize sound when the card is first activated
   */
  useEffect(() => {
    const initAndPlay = async () => {
      // Lazy load only if ACTIVE and NOT YET LOADED
      if (soundData?.active && !howlRef.current && !loading) {
        setLoading(true);
        const audioUrl = await getFreesoundUrl(query);

        if (!audioUrl) {
          setLoading(false);
          return;
        }

        const newHowl = new Howl({
          src: [audioUrl],
          loop: type === 'loop',
          volume: 0,
          html5: false,
          format: ['mp3'],
          onload: function () {
            setLoading(false);
            if (type === 'loop') setupFilter(newHowl);

            // Start playing with a smooth fade
            newHowl.play();
            newHowl.fade(0, soundData.volume, 1000);
          },
          onloaderror: () => setLoading(false),
        });

        howlRef.current = newHowl;
      }
    };

    initAndPlay();
  }, [soundData?.active]); // Run when user toggles the card

  /**
   * Control: Handle Play/Pause and Volume changes
   */
  useEffect(() => {
    const howl = howlRef.current;
    if (!howl || loading) return;

    if (soundData?.active) {
      if (!howl.playing()) howl.play();
      howl.fade(howl.volume(), soundData.volume, 500);
    } else {
      howl.fade(howl.volume(), 0, 500);
      // We don't stop immediately to allow the fade-out to finish
      const timer = setTimeout(() => {
        if (!activeSounds[id]?.active) howl.stop();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [soundData?.active, soundData?.volume]);

  /**
   * Tone: Real-time filter frequency updates
   */
  useEffect(() => {
    if (filterRef.current && soundData?.tone !== undefined && howlRef.current) {
      const freq = Math.pow(soundData.tone, 2) * 19000 + 100;
      filterRef.current.frequency.setTargetAtTime(
        freq,
        Howler.ctx.currentTime,
        0.1
      );

      // Volume compensation for muffled sounds
      const compensation = 1 + (1 - soundData.tone) * 0.5;
      howlRef.current.volume(Math.min(soundData.volume * compensation, 1));
    }
  }, [soundData?.tone, soundData?.volume]);

  const getSliderValue = () => {
    if (mode === 'volume') return soundData?.volume ?? 0.5;
    if (mode === 'filter') return soundData?.tone ?? 0.5;
    return (soundData?.interval ?? 30) / 60;
  };

  return (
    <div
      onClick={() => !loading && toggleSound(id)}
      className={cn(
        'relative flex flex-col items-center justify-center p-8 pb-14 rounded-[2.5rem] cursor-pointer transition-all duration-500 border overflow-hidden',
        soundData?.active
          ? `bg-zinc-900/40 ${currentColor.border} ${currentColor.glow}` // Đổi màu glow & border
          : 'bg-zinc-900/40 border-white/5 opacity-60 hover:opacity-100',
        loading && 'animate-pulse cursor-wait'
      )}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-20">
          <div className={`w-6 h-6 border-2 ${currentColor.border} border-t-transparent rounded-full animate-spin`} />
        </div>
      )}

      <Icon
        className={cn(
          'w-10 h-10 mb-4 transition-all duration-500',
          soundData?.active ? `${currentColor.text} scale-110` : 'text-zinc-600'
        )}
      />

      <span
        className={cn(
          'text-[10px] font-bold uppercase tracking-[0.2em]',
          soundData?.active ? 'text-zinc-200' : 'text-zinc-600'
        )}
      >
        {name}
      </span>

      {soundData?.active && !loading && (
        <div
          className="absolute inset-x-8 bottom-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between mb-2 px-1">
            <span className="text-[7px] mono text-zinc-500 uppercase">
              {mode}
            </span>
            <span
              className={cn(
                'text-[7px] mono transition-colors duration-500',
                currentColor.text
              )}
            >
              {Math.round(getSliderValue() * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={getSliderValue()}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              if (mode === 'volume') updateSoundState(id, { volume: val });
              if (mode === 'filter') updateSoundState(id, { tone: val });
              if (mode === 'interval')
                updateSoundState(id, { interval: val * 60 });
            }}
            className={cn(
              'w-full h-[2px] bg-zinc-800 appearance-none outline-none cursor-pointer transition-all duration-500',
              currentColor.accent // Accent color cho thanh trượt
            )}
          />
        </div>
      )}
    </div>
  );
};
