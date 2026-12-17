import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { readSessionFlag, SESSION_KEYS, writeSessionFlag } from '../utils/session';

export interface DeskAudioControls {
  soundEnabled: boolean;
  enableWithSound: () => void;
  enterMuted: () => void;
  toggleSound: () => void;
  playClick: (variant?: 'soft' | 'enter') => void;
}

export function useDeskAudio(): DeskAudioControls {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    readSessionFlag(SESSION_KEYS.sound)
  );

  // When a returning session had sound enabled, unlock Web Audio on first user gesture
  useEffect(() => {
    if (!soundEnabled) return;

    const unlock = () => {
      soundEngine.enable();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [soundEnabled]);

  const enableWithSound = useCallback(() => {
    soundEngine.enable();
    soundEngine.playClick('enter');
    setSoundEnabled(true);
    writeSessionFlag(SESSION_KEYS.sound, true);
  }, []);

  const enterMuted = useCallback(() => {
    soundEngine.mute();
    setSoundEnabled(false);
    writeSessionFlag(SESSION_KEYS.sound, false);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        soundEngine.enable();
        soundEngine.playClick('soft');
      } else {
        soundEngine.mute();
      }
      writeSessionFlag(SESSION_KEYS.sound, next);
      return next;
    });
  }, []);

  const playClick = useCallback((variant: 'soft' | 'enter' = 'soft') => {
    soundEngine.playClick(variant);
  }, []);

  return {
    soundEnabled,
    enableWithSound,
    enterMuted,
    toggleSound,
    playClick,
  };
}
