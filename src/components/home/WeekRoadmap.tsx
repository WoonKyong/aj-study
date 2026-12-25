import React, { useState } from 'react';
import { BookOpen, Check, ChevronRight, Lock, Play, RotateCcw, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { WeekCurriculum } from '../../types';
import { WeekComicCard } from './WeekComicCard';
import { WeekVocabModal } from './WeekVocabModal';

interface WeekRoadmapProps {
  weeks: WeekCurriculum[];
  selectedWeekId: string;
  onSelectWeek: (weekId: string) => void;
  onStartStep: (weekId: string, stepId: string) => void;
  onStartWeeklyTest: (weekId: string) => void;
}

const WEEK_SHORT_TOPICS: Record<number, string> = {
  1: '문장 기초',
  2: 'be동사',
  3: '일반동사',
  4: '진행·can',
  5: '과거·미래',
};

const WEEK_BANNER_GRADIENTS: Record<string, string> = {
  berry: 'from-berry-500 to-lavender-500 shadow-berry-200/70',
  lavender: 'from-lavender-500 to-berry-400 shadow-lavender-200/70',
  mint: 'from-mint-500 to-lavender-500 shadow-mint-100',
  butter: 'from-butter-500 to-berry-400 shadow-butter-100',
};

export const WeekRoadmap: React.FC<WeekRoadmapProps> = ({
  weeks,
  selectedWeekId,
  onSelectWeek,
  onStartStep,
  onStartWeeklyTest,
}) => {
  const { state, isStepUnlocked, isWeeklyTestUnlocked } = useApp();
  const [vocabModalOpen, setVocabModalOpen] = useState(false);

  const currentWeek = weeks.find((w) => w.id === selectedWeekId) ?? weeks[0];
  const weeklyTestUnlocked = isWeeklyTestUnlocked(currentWeek.id);
  const weekTestAttempts = state.weeklyTestHistory.filter(
    (h) => h.weekId === currentWeek.id
  );
  const bestTestScore =
    weekTestAttempts.length > 0
      ? Math.max(...weekTestAttempts.map((a) => a.score))
      : null;

  const nextStepIndex = currentWeek.steps.findIndex(
    (step, idx) => isStepUnlocked(currentWeek.id, idx) && !state.completedSteps[step.id]
  );

  const bannerGradient =
    WEEK_BANNER_GRADIENTS[currentWeek.themeColor ?? 'lavender'] ??
    WEEK_BANNER_GRADIENTS.lavender;

  return (
    <section aria-label="주차별 학습 로드맵" className="space-y-4">
      {/* 5-Week Selector Cards */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {weeks.map((week) => {
          const active = week.id === currentWeek.id;
          const doneSteps = week.steps.filter((s) => Boolean(state.completedSteps[s.id])).length;
          const allDone = doneSteps === week.steps.length;

          return (
            <button
              key={week.id}
              id={`week-tab-${week.weekNumber}`}
              type="button"
              onClick={() => onSelectWeek(week.id)}
              className={`tap-btn py-2 px-1 sm:px-2 rounded-2xl text-center cursor-pointer transition-all border ${
                active
                  ? 'bg-ink-900 text-white border-ink-900 shadow-sm'
                  : 'bg-white text-ink-700 border-cream-200 hover:border-berry-200'
              }`}
            >
              <span className="font-en block text-[11px] sm:text-xs font-black">
                W{week.weekNumber}
              </span>
              <span
                className={`block text-[10px] font-bold mt-0.5 truncate ${
                  active ? 'text-berry-200' : 'text-ink-500'
                }`}
              >
                {WEEK_SHORT_TOPICS[week.weekNumber] ?? `${doneSteps}/${week.steps.length}`}
              </span>
              <span
                className={`font-en inline-block text-[9px] sm:text-[10px] font-extrabold mt-1 px-1.5 rounded-full ${
                  allDone
                    ? 'bg-mint-500 text-white'
                    : active
                      ? 'bg-white/15 text-white'
                      : 'bg-cream-100 text-ink-500'
                }`}
              >
                {doneSteps}/{week.steps.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Week Mission Banner + 20-Word Quick Vocab Sheet Button */}
      <div className={`rounded-3xl bg-gradient-to-r ${bannerGradient} text-white p-5 shadow-lg`}>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-en inline-block text-xs font-black uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
            Week {currentWeek.weekNumber} Mission
          </span>

          <button
            type="button"
            id="open-week-vocab-btn"
            onClick={() => setVocabModalOpen(true)}
            className="tap-btn inline-flex items-center gap-1.5 text-xs font-extrabold bg-white text-ink-900 px-3 py-1.5 rounded-full shadow-xs cursor-pointer hover:bg-cream-50"
          >
            <BookOpen className="w-3.5 h-3.5 text-berry-500" />
            <span>이번 주 단어 20개 보기</span>
          </button>
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold mt-3 leading-snug">
          {currentWeek.title}
        </h2>
        <p className="text-xs sm:text-sm text-white/92 mt-1 leading-relaxed">
          {currentWeek.description}
        </p>
      </div>

      {/* Ajin's Custom Illustrated 2-Panel English Comic */}
      {currentWeek.comic && (
        <WeekComicCard weekNumber={currentWeek.weekNumber} comic={currentWeek.comic} />
      )}

      {/* Vertical Game-Stage Roadmap */}
      <div className="relative py-2">
        <div
          aria-hidden="true"
          className="absolute left-7 sm:left-1/2 top-8 bottom-12 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-berry-200 via-lavender-200 to-butter-400/50"
        />

        <div className="space-y-4 relative">
          {currentWeek.steps.map((step, index) => {
            const unlocked = isStepUnlocked(currentWeek.id, index);
            const completed = state.completedSteps[step.id];
            const isCurrent = index === nextStepIndex;
            const alignRightOnDesktop = index % 2 === 1;

            return (
              <div
                key={step.id}
                className={`relative flex items-center gap-3.5 sm:gap-0 ${
                  alignRightOnDesktop ? 'sm:flex-row-reverse' : 'sm:flex-row'
                }`}
              >
                {/* Stage Node Circle */}
                <div className="relative z-10 shrink-0 sm:absolute sm:left-1/2 sm:-translate-x-1/2">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && onStartStep(currentWeek.id, step.id)}
                    aria-label={`Step ${step.stepNumber}: ${step.title}`}
                    className={`tap-btn w-14 h-14 rounded-full flex items-center justify-center border-4 border-cream-50 shadow-md transition-all ${
                      completed
                        ? 'bg-mint-500 text-white cursor-pointer'
                        : isCurrent
                          ? 'bg-berry-500 text-white animate-float cursor-pointer ring-4 ring-berry-200/70'
                          : unlocked
                            ? 'bg-lavender-500 text-white cursor-pointer'
                            : 'bg-cream-200 text-ink-300 cursor-not-allowed'
                    }`}
                  >
                    {completed ? (
                      <Check className="w-7 h-7 stroke-[3]" />
                    ) : unlocked ? (
                      <span className="font-en text-lg font-black">{step.stepNumber}</span>
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {/* Stage Card */}
                <div
                  className={`flex-1 sm:w-[calc(50%-2.5rem)] sm:flex-none ${
                    alignRightOnDesktop ? 'sm:pl-2' : 'sm:pr-2'
                  }`}
                >
                  <button
                    type="button"
                    id={`roadmap-step-${step.id}`}
                    disabled={!unlocked}
                    onClick={() => unlocked && onStartStep(currentWeek.id, step.id)}
                    className={`tap-btn w-full text-left rounded-3xl p-4 transition-all ${
                      unlocked
                        ? isCurrent
                          ? 'soft-card-tinted ring-2 ring-berry-400/50 cursor-pointer hover:shadow-lg'
                          : 'soft-card cursor-pointer hover:border-berry-200 hover:shadow-md'
                        : 'bg-white/60 border border-cream-200/80 opacity-70 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-en text-xs font-black px-2.5 py-0.5 rounded-full ${
                          completed
                            ? 'bg-mint-100 text-mint-600'
                            : isCurrent
                              ? 'bg-berry-100 text-berry-600'
                              : unlocked
                                ? 'bg-lavender-100 text-lavender-600'
                                : 'bg-cream-200 text-ink-500'
                        }`}
                      >
                        STEP {step.stepNumber}
                      </span>

                      <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
                        <span>{step.badge.icon}</span>
                        <span>{completed ? '완료 (+10코인)' : '+10코인'}</span>
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-ink-900 mt-2 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs text-ink-500 mt-0.5">{step.subtitle}</p>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-ink-500">
                        단어 {step.vocabulary.length}개 · 퀴즈 {step.quizzes.length}문제
                      </span>
                      {completed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-mint-600">
                          <RotateCcw className="w-3.5 h-3.5" />
                          복습하기
                        </span>
                      ) : unlocked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-berry-600">
                          <Play className="w-3.5 h-3.5 fill-current" />
                          학습 시작
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-300">
                          <Lock className="w-3 h-3" />
                          Step {step.stepNumber - 1} 완료 시 해제
                        </span>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            );
          })}

          {/* Weekly Test Final Stage */}
          <div className="pt-3 relative z-10">
            <button
              type="button"
              id={`roadmap-weekly-test-${currentWeek.id}`}
              disabled={!weeklyTestUnlocked}
              onClick={() => weeklyTestUnlocked && onStartWeeklyTest(currentWeek.id)}
              className={`tap-btn w-full text-left rounded-3xl p-5 border-2 transition-all ${
                weeklyTestUnlocked
                  ? 'bg-gradient-to-br from-butter-50 via-white to-berry-50 border-butter-400/70 shadow-lg shadow-butter-100 cursor-pointer hover:shadow-xl'
                  : 'bg-white/65 border-cream-200 opacity-75 cursor-not-allowed'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                      weeklyTestUnlocked
                        ? 'bg-gradient-to-br from-butter-400 to-berry-400 text-white shadow-md'
                        : 'bg-cream-200 text-ink-300'
                    }`}
                  >
                    {weeklyTestUnlocked ? (
                      <Trophy className="w-7 h-7" />
                    ) : (
                      <Lock className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-en text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-butter-100 text-butter-500">
                        Weekly Test
                      </span>
                      {bestTestScore !== null && (
                        <span className="text-xs font-extrabold text-mint-600 bg-mint-50 px-2.5 py-0.5 rounded-full">
                          최고 점수 {bestTestScore}점
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold text-ink-900 mt-1">
                      Week {currentWeek.weekNumber} 주간 시험 (10문제)
                    </h3>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {weeklyTestUnlocked
                        ? '100점 도전 시 100코인 + 만점 트로피 배지 지급!'
                        : 'Step 1~5를 모두 완료하면 주간 시험이 열려요!'}
                    </p>
                  </div>
                </div>

                {weeklyTestUnlocked && (
                  <div className="w-9 h-9 rounded-full bg-berry-500 text-white flex items-center justify-center shrink-0 self-center">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-4 gap-1.5 text-center">
                <div className="rounded-xl bg-white/90 border border-butter-100 py-1.5 px-1">
                  <span className="block text-[10px] font-bold text-ink-500">100점</span>
                  <span className="text-xs font-extrabold text-berry-600">100코인🏆</span>
                </div>
                <div className="rounded-xl bg-white/90 border border-butter-100 py-1.5 px-1">
                  <span className="block text-[10px] font-bold text-ink-500">90~99점</span>
                  <span className="text-xs font-extrabold text-lavender-600">70코인</span>
                </div>
                <div className="rounded-xl bg-white/90 border border-butter-100 py-1.5 px-1">
                  <span className="block text-[10px] font-bold text-ink-500">80~89점</span>
                  <span className="text-xs font-extrabold text-mint-600">40코인</span>
                </div>
                <div className="rounded-xl bg-white/90 border border-butter-100 py-1.5 px-1">
                  <span className="block text-[10px] font-bold text-ink-500">80점 미만</span>
                  <span className="text-xs font-extrabold text-ink-700">10코인</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <WeekVocabModal
        week={currentWeek}
        isOpen={vocabModalOpen}
        onClose={() => setVocabModalOpen(false)}
      />
    </section>
  );
};
