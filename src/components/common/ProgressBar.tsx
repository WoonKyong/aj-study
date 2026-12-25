import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: 'berry' | 'lavender' | 'mint' | 'butter';
  height?: 'sm' | 'md' | 'lg';
  className?: string;
}

const COLOR_MAP = {
  berry: 'from-berry-400 to-berry-500',
  lavender: 'from-lavender-500 to-berry-400',
  mint: 'from-mint-500 to-mint-600',
  butter: 'from-butter-400 to-butter-500',
};

const HEIGHT_MAP = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-3.5',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  color = 'berry',
  height = 'md',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-cream-200/80 ${HEIGHT_MAP[height]} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full bg-gradient-to-r ${COLOR_MAP[color]} transition-all duration-500 ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
