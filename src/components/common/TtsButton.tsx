import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ttsService } from '../../services/ttsService';

interface TtsButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export const TtsButton: React.FC<TtsButtonProps> = ({
  text,
  size = 'md',
  label,
  className = '',
}) => {
  const { state } = useApp();
  const [speaking, setSpeaking] = useState(false);
  const isSlow = state.settings.ttsRate === 0.75;

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    ttsService.speak(
      text,
      state.settings.ttsRate,
      () => setSpeaking(true),
      () => setSpeaking(false)
    );
  };

  const sizeClass =
    size === 'sm'
      ? 'h-9 px-2.5 text-xs gap-1.5'
      : size === 'lg'
        ? 'h-12 px-4 text-sm gap-2'
        : 'h-10 px-3 text-xs gap-1.5';

  const colorClass = speaking
    ? isSlow
      ? 'bg-lavender-500 text-white shadow-md shadow-lavender-200 scale-[1.03]'
      : 'bg-berry-500 text-white shadow-md shadow-berry-200 scale-[1.03]'
    : isSlow
      ? 'bg-lavender-50 text-lavender-600 hover:bg-lavender-100 border border-lavender-200/80'
      : 'bg-berry-50 text-berry-600 hover:bg-berry-100 border border-berry-200/70';

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={`원어민 발음 듣기 (${isSlow ? '천천히 0.75x' : '보통 1.0x'}): ${text}`}
      className={`tap-btn inline-flex items-center justify-center rounded-full font-semibold transition-all cursor-pointer ${sizeClass} ${colorClass} ${className}`}
    >
      <Volume2 className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
      {label && <span>{isSlow ? `${label} 0.75x` : label}</span>}
    </button>
  );
};

export const TtsRateToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { state, setTtsRate } = useApp();
  const rate = state.settings.ttsRate;

  const handleSelectRate = (nextRate: 1.0 | 0.75) => {
    ttsService.stop();
    setTtsRate(nextRate);
  };

  return (
    <div
      role="group"
      aria-label="발음 속도 선택"
      className={`inline-flex items-center rounded-full bg-cream-100 p-1 border border-cream-200 ${className}`}
    >
      <button
        type="button"
        onClick={() => handleSelectRate(1.0)}
        className={`tap-btn px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
          rate === 1.0
            ? 'bg-white text-berry-600 shadow-xs'
            : 'text-ink-500 hover:text-ink-900'
        }`}
      >
        보통 1.0x
      </button>
      <button
        type="button"
        onClick={() => handleSelectRate(0.75)}
        className={`tap-btn px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
          rate === 0.75
            ? 'bg-white text-lavender-600 shadow-xs'
            : 'text-ink-500 hover:text-ink-900'
        }`}
      >
        천천히 0.75x
      </button>
    </div>
  );
};
