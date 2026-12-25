import React from 'react';
import { BookOpen, X } from 'lucide-react';
import type { WeekCurriculum } from '../../types';
import { TtsButton, TtsRateToggle } from '../common/TtsButton';

interface WeekVocabModalProps {
  week: WeekCurriculum;
  isOpen: boolean;
  onClose: () => void;
}

export const WeekVocabModal: React.FC<WeekVocabModalProps> = ({
  week,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const allWords = week.steps.flatMap((step) =>
    step.vocabulary.map((v) => ({ ...v, stepNumber: step.stepNumber }))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-900/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Week ${week.weekNumber} 영단어 20개 모아보기`}
    >
      <div className="w-full max-w-xl max-h-[86dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-cream-50 shadow-2xl border border-cream-200 overflow-hidden animate-pop">
        <div className="px-5 py-4 bg-white border-b border-cream-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-berry-50 text-berry-500 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink-900">
                Week {week.weekNumber} 필수 영단어 {allWords.length}개 한눈에 보기
              </h2>
              <p className="text-[11px] font-semibold text-ink-500">
                스피커 버튼을 눌러 원어민 발음을 들으며 복습해 보세요
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="단어장 닫기"
            className="w-9 h-9 rounded-full bg-cream-100 text-ink-500 hover:bg-cream-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-cream-50 border-b border-cream-200/80 flex items-center justify-between">
          <span className="text-xs font-bold text-ink-500">발음 속도</span>
          <TtsRateToggle />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {allWords.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-cream-200 p-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-en text-[10px] font-black text-lavender-600 bg-lavender-50 px-2 py-0.5 rounded-full">
                    Step {item.stepNumber}
                  </span>
                  <span className="font-en text-lg font-black text-ink-900">{item.word}</span>
                  <span className="font-en text-xs text-ink-300">{item.pronunciation}</span>
                </div>
                <p className="text-sm font-extrabold text-berry-600 mt-0.5">{item.meaning}</p>
                <p className="font-en text-xs text-ink-500 mt-1">{item.exampleEn}</p>
              </div>
              <TtsButton text={item.word} size="sm" label="발음" className="shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
