import React from 'react';
import { Award, Coins, Flame, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getWeeks } from '../../data/curriculum';
import type { WeekCurriculum } from '../../types';
import { getTimeGreeting } from '../../utils/korean';
import { getDisplayStreak } from '../../utils/streak';
import { ProgressBar } from '../common/ProgressBar';

interface DashboardSummaryProps {
  currentWeek: WeekCurriculum;
}

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({ currentWeek }) => {
  const { state } = useApp();
  const weeks = getWeeks();
  const { greeting, subMessage } = getTimeGreeting(state.settings.studentName);
  const streak = getDisplayStreak(state.streakCount, state.lastStudyDate);

  const completedStepCount = currentWeek.steps.filter((s) =>
    Boolean(state.completedSteps[s.id])
  ).length;
  const hasPassedWeeklyTest = state.weeklyTestHistory.some(
    (h) => h.weekId === currentWeek.id && h.score >= 80
  );
  const totalStages = currentWeek.steps.length + 1;
  const completedStages = completedStepCount + (hasPassedWeeklyTest ? 1 : 0);
  const progressPercent = Math.round((completedStages / totalStages) * 100);

  const totalAllSteps = weeks.reduce((acc, w) => acc + w.steps.length, 0);
  const completedAllSteps = Object.keys(state.completedSteps).length;

  return (
    <section aria-label="학습 대시보드" className="space-y-3.5">
      <div className="soft-card-tinted rounded-3xl p-5 sm:p-6 relative overflow-hidden">
        {/* Hero Greeting Row with Ajin's Custom Pastel Illustration */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl p-1 bg-gradient-to-br from-berry-400 via-lavender-400 to-mint-500 shadow-md shadow-berry-200/70">
              <img
                src="/images/ajin-hero.jpg"
                alt="응원하는 아진이 캐릭터"
                className="w-full h-full rounded-[20px] object-cover bg-white"
              />
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-butter-400 text-white flex items-center justify-center shadow-sm border-2 border-white"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-berry-600 bg-white/90 border border-berry-200/70 px-2.5 py-0.5 rounded-full">
              전체 완주 {completedAllSteps}/{totalAllSteps} 스텝
            </span>
            <h1 className="text-lg sm:text-2xl font-extrabold text-ink-900 tracking-tight mt-1.5 leading-snug">
              {greeting}
            </h1>
            <p className="text-xs sm:text-sm text-ink-500 mt-0.5 font-medium leading-relaxed">
              {subMessage}
            </p>
          </div>
        </div>

        {/* Streak & Coins Pills */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/95 border border-berry-100 px-3.5 py-2.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-berry-50 text-berry-500 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-ink-500">연속 학습</span>
              <span className="font-en text-base font-extrabold text-ink-900">
                {streak}일째
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-white/95 border border-butter-100 px-3.5 py-2.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-butter-50 text-butter-500 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-ink-500">보유 코인</span>
              <span className="font-en text-base font-extrabold text-ink-900">
                {state.coins.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Current Week Progress Bar */}
        <div className="mt-4 pt-4 border-t border-berry-100/80">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-ink-700">
              Week {currentWeek.weekNumber} 진행률 ({completedStages}/{totalStages})
            </span>
            <span className="font-en text-berry-600">{progressPercent}%</span>
          </div>
          <ProgressBar value={progressPercent} color="berry" height="md" />
        </div>
      </div>

      {/* Collected Badges strip */}
      {state.earnedBadges.length > 0 && (
        <div className="soft-card rounded-2xl px-4 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-lavender-600 shrink-0">
            <Award className="w-4 h-4" />
            <span>내 배지 ({state.earnedBadges.length})</span>
          </div>
          <div className="flex items-center gap-2">
            {state.earnedBadges.map((badge) => (
              <span
                key={badge.id}
                title={badge.description ?? badge.name}
                className="inline-flex items-center gap-1 rounded-full bg-lavender-50 border border-lavender-100 px-2.5 py-1 text-xs font-bold text-ink-700 shrink-0"
              >
                <span>{badge.icon}</span>
                <span>{badge.name}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
