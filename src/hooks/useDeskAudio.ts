import { useCallback, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

export interface DeskAudioControls {
  soundEnabled: boolean;
  enableWithSound: () => void;
  enterMuted: () => void;
  toggleSound: () => void;
  playClick: (variant?: 'soft' | 'enter') => void;
}

export function useDeskAudio(): DeskAudioControls {
  const [soundEnabled, setSoundEnabled] = useState(false);

  const enableWithSound = useCallback(() => {
    soundEngine.enable();
    soundEngine.playClick('enter');
    setSoundEnabled(true);
  }, []);

  const enterMuted = useCallback(() => {
    soundEngine.mute();
    setSoundEnabled(false);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      if (prev) {
        soundEngine.mute();
        return false;
      }
      soundEngine.enable();
      soundEngine.playClick('soft');
      return true;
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

