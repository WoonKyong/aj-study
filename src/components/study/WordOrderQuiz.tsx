import React from 'react';
import { RotateCcw } from 'lucide-react';

interface WordOrderQuizProps {
  words: string[];
  selectedIndices: number[];
  disabled?: boolean;
  onChangeSelected: (nextIndices: number[]) => void;
}

export const WordOrderQuiz: React.FC<WordOrderQuizProps> = ({
  words,
  selectedIndices,
  disabled = false,
  onChangeSelected,
}) => {
  const handleSelectWord = (wordIndex: number) => {
    if (disabled || selectedIndices.includes(wordIndex)) return;
    onChangeSelected([...selectedIndices, wordIndex]);
  };

  const handleRemovePosition = (posIndex: number) => {
    if (disabled) return;
    const next = [...selectedIndices];
    next.splice(posIndex, 1);
    onChangeSelected(next);
  };

  const handleReset = () => {
    if (disabled) return;
    onChangeSelected([]);
  };

  return (
    <div className="space-y-4">
      {/* Answer Construction Tray */}
      <div className="min-h-[76px] rounded-2xl bg-cream-50 border-2 border-dashed border-lavender-200 p-3.5 flex flex-wrap items-center gap-2">
        {selectedIndices.length === 0 ? (
          <span className="text-sm text-ink-300 font-semibold mx-auto">
            아래 단어 카드를 순서대로 눌러 문장을 만들어 보세요
          </span>
        ) : (
          selectedIndices.map((wordIdx, posIdx) => (
            <button
              key={`${wordIdx}-${posIdx}`}
              type="button"
              disabled={disabled}
              onClick={() => handleRemovePosition(posIdx)}
              className="tap-btn font-en px-3.5 py-2 rounded-xl bg-lavender-500 text-white text-base font-extrabold shadow-xs cursor-pointer disabled:cursor-default"
            >
              {words[wordIdx]}
            </button>
          ))
        )}
      </div>

      {/* Reset button */}
      {selectedIndices.length > 0 && !disabled && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-bold text-ink-500 hover:text-berry-600 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            다시 배열하기
          </button>
        </div>
      )}

      {/* Available Word Chips */}
      <div className="flex flex-wrap gap-2.5 justify-center pt-1">
        {words.map((word, idx) => {
          const used = selectedIndices.includes(idx);
          return (
            <button
              key={`${word}-${idx}`}
              type="button"
              disabled={disabled || used}
              onClick={() => handleSelectWord(idx)}
              className={`tap-btn font-en min-h-[46px] px-4 py-2 rounded-2xl text-base font-extrabold border-2 transition-all ${
                used
                  ? 'bg-cream-100 border-cream-200 text-transparent select-none cursor-default'
                  : 'bg-white border-cream-200 hover:border-berry-400 text-ink-900 shadow-2xs cursor-pointer'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
};
