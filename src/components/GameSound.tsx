'use client';

import { useEffect, useRef } from 'react';

type SoundType = 'eat' | 'gameOver' | 'move';

const GameSound = () => {
  const eatSoundRef = useRef<HTMLAudioElement>(null);
  const gameOverSoundRef = useRef<HTMLAudioElement>(null);
  const moveSoundRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // Create simple audio contexts for sound effects
    const createBeepSound = (frequency: number, duration: number, type: OscillatorType = 'sine') => {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      
      const audioContext = new AudioContextClass();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gainNode.gain.value = 0.3;

      oscillator.start();
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + duration);
      oscillator.stop(audioContext.currentTime + duration);
    };

    // Store functions in a way accessible to the component
    (window as typeof window & { playEatSound?: () => void }).playEatSound = () => createBeepSound(523.25, 0.1); // C5 note
    (window as typeof window & { playGameOverSound?: () => void }).playGameOverSound = () => {
      createBeepSound(220, 0.5, 'square'); // A3 note
      setTimeout(() => createBeepSound(174.61, 0.5, 'square'), 100); // F3 note
    };
    (window as typeof window & { playMoveSound?: () => void }).playMoveSound = () => createBeepSound(330, 0.05); // E4 note
  }, []);

  return (
    <div className="hidden">
      {/* Audio elements for sound effects */}
      <audio ref={eatSoundRef} />
      <audio ref={gameOverSoundRef} />
      <audio ref={moveSoundRef} />
    </div>
  );
};

export const playSound = (soundType: SoundType) => {
  switch (soundType) {
    case 'eat':
      (window as typeof window & { playEatSound?: () => void }).playEatSound?.();
      break;
    case 'gameOver':
      (window as typeof window & { playGameOverSound?: () => void }).playGameOverSound?.();
      break;
    case 'move':
      (window as typeof window & { playMoveSound?: () => void }).playMoveSound?.();
      break;
    default:
      break;
  }
};

export default GameSound;