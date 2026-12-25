import React, { useState } from 'react';
import { BookHeart, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { WeekComic } from '../../types';
import { TtsButton, TtsRateToggle } from '../common/TtsButton';

interface WeekComicCardProps {
  weekNumber: number;
  comic: WeekComic;
}

export const WeekComicCard: React.FC<WeekComicCardProps> = ({ weekNumber, comic }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <section
      aria-label={`Week ${weekNumber} 영어 만화`}
      className="soft-card rounded-3xl overflow-hidden border border-berry-200/70"
    >
      {/* Header bar */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-4 sm:px-5 py-3.5 bg-gradient-to-r from-berry-50 via-cream-50 to-lavender-50 flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white border border-berry-200 text-berry-500 flex items-center justify-center shrink-0 shadow-2xs">
            <BookHeart className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-extrabold text-berry-600 block">
              Week {weekNumber} 1분 영어 만화
            </span>
            <h3 className="text-sm sm:text-base font-extrabold text-ink-900 truncate">
              {comic.title}
            </h3>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-500 shrink-0 bg-white px-2.5 py-1 rounded-full border border-cream-200">
          {expanded ? (
            <>
              접기 <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              만화 보기 <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </span>
      </button>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-4 bg-white animate-pop">
          {/* Custom 2-Panel Webtoon Illustration */}
          <div className="rounded-2xl overflow-hidden border-2 border-cream-200 shadow-xs bg-cream-50">
            <img
              src={comic.image}
              alt={comic.title}
              className="w-full h-auto object-cover block"
              loading="lazy"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-ink-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-berry-400 shrink-0" />
              <span>{comic.subtitle}</span>
            </p>
            <TtsRateToggle />
          </div>

          {/* Speech Bubble Lines */}
          <div className="space-y-2.5">
            {comic.lines.map((line, idx) => {
              const isAjin = line.speaker === '아진';
              return (
                <div
                  key={idx}
                  className={`rounded-2xl p-3.5 border flex items-start justify-between gap-3 ${
                    isAjin
                      ? 'bg-berry-50/55 border-berry-200/70'
                      : 'bg-lavender-50/60 border-lavender-200/70'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                          isAjin
                            ? 'bg-berry-500 text-white'
                            : 'bg-lavender-500 text-white'
                        }`}
                      >
                        장면 {line.panelNumber} · {line.speaker}
                      </span>
                      <span className="text-[11px] font-bold text-ink-500 bg-white px-2 py-0.5 rounded-full border border-cream-200">
                        핵심: {line.grammarTag}
                      </span>
                    </div>
                    <p className="font-en text-sm sm:text-base font-extrabold text-ink-900 leading-snug">
                      &ldquo;{line.en}&rdquo;
                    </p>
                    <p className="text-xs text-ink-700 font-medium">{line.ko}</p>
                  </div>

                  <TtsButton
                    text={line.en}
                    size="sm"
                    label="듣기"
                    className="shrink-0 mt-1"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
