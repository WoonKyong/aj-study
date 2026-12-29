import React from 'react';
import { Award, Trophy } from 'lucide-react';
import type { UserProgressState, WeekCurriculum } from '../../types';

interface WeeklyAchievementChartProps {
  weeks: WeekCurriculum[];
  state: UserProgressState;
}

const WEEK_SHORT_LABELS: Record<number, string> = {
  1: '문장 기초',
  2: 'be동사',
  3: '일반동사',
  4: '진행·can',
  5: '과거·미래',
};

export const WeeklyAchievementChart: React.FC<WeeklyAchievementChartProps> = ({
  weeks,
  state,
}) => {
  return (
    <div className="soft-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-ink-900">주차별 진도 · 성취도</h2>
          <p className="text-xs text-ink-500 mt-0.5">
            스텝별 정답률과 주간 시험 최고 점수를 한눈에 비교해 보세요
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-[11px] font-bold text-ink-500">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-mint-500" /> 90%+
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-lavender-500" /> 75~89%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-butter-400" /> 75% 미만
          </span>
        </div>
      </div>

      <div className="space-y-3.5">
        {weeks.map((week) => {
          const stepRecords = week.steps.map((s) => state.completedSteps[s.id]);
          const completedSteps = stepRecords.filter(Boolean);
          const completionPct = Math.round(
            (completedSteps.length / Math.max(1, week.steps.length)) * 100
          );
          const avgAccuracy =
            completedSteps.length > 0
              ? Math.round(
                  completedSteps.reduce((sum, rec) => sum + (rec?.bestAccuracy ?? 0), 0) /
                    completedSteps.length
                )
              : null;

          const testAttempts = state.weeklyTestHistory.filter((h) => h.weekId === week.id);
          const bestTestScore =
            testAttempts.length > 0 ? Math.max(...testAttempts.map((t) => t.score)) : null;

          return (
            <div
              key={week.id}
              className="rounded-2xl bg-cream-50/90 border border-cream-200 p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-en text-xs font-black px-2.5 py-0.5 rounded-full bg-ink-900 text-white shrink-0">
                    W{week.weekNumber}
                  </span>
                  <span className="text-sm font-extrabold text-ink-900 truncate">
                    {WEEK_SHORT_LABELS[week.weekNumber] ?? week.title}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {avgAccuracy !== null && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-lavender-50 text-lavender-600 border border-lavender-100">
                      <Award className="w-3 h-3" />
                      스텝 평균 {avgAccuracy}%
                    </span>
                  )}
                  {bestTestScore !== null ? (
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        bestTestScore === 100
                          ? 'bg-butter-100 text-butter-500 border border-butter-400/50'
                          : bestTestScore >= 80
                            ? 'bg-mint-100 text-mint-600'
                            : 'bg-berry-100 text-berry-600'
                      }`}
                    >
                      <Trophy className="w-3 h-3" />
                      시험 {bestTestScore}점
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-ink-300 border border-cream-200">
                      시험 미응시
                    </span>
                  )}
                </div>
              </div>

              {/* Completion Progress Bar */}
              <div className="flex items-center gap-2.5">
                <div className="flex-1 h-2.5 rounded-full bg-cream-200/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      completionPct === 100
                        ? 'bg-gradient-to-r from-mint-500 to-mint-600'
                        : 'bg-gradient-to-r from-berry-400 to-lavender-500'
                    }`}
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
                <span className="font-en text-xs font-extrabold text-ink-700 w-10 text-right">
                  {completedSteps.length}/{week.steps.length}
                </span>
              </div>

              {/* Per-step Accuracy Pills (Step 1 ~ 5) */}
              <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                {week.steps.map((step, idx) => {
                  const rec = stepRecords[idx];
                  const acc = rec?.bestAccuracy;
                  const pillStyle = !rec
                    ? 'bg-white text-ink-300 border-cream-200'
                    : acc! >= 90
                      ? 'bg-mint-50 text-mint-600 border-mint-500/40'
                      : acc! >= 75
                        ? 'bg-lavender-50 text-lavender-600 border-lavender-200'
                        : 'bg-butter-50 text-butter-500 border-butter-400/50';

                  return (
                    <div
                      key={step.id}
                      title={`Step ${step.stepNumber}: ${step.title} (${rec ? `${acc}%` : '미완료'})`}
                      className={`rounded-xl border py-1.5 px-1 text-center ${pillStyle}`}
                    >
                      <span className="font-en block text-[10px] font-bold">
                        S{step.stepNumber}
                      </span>
                      <span className="font-en block text-xs font-black mt-0.5">
                        {rec ? `${acc}%` : '-'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
