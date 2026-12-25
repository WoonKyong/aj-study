import React from 'react';
import { AlertCircle, CheckCircle2, Clock, Coins, Flame, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getWeeks } from '../../data/curriculum';
import { formatDuration } from '../../hooks/useTimer';
import { getDisplayStreak } from '../../utils/streak';

export const ProgressReport: React.FC = () => {
  const { state } = useApp();
  const weeks = getWeeks();
  const streak = getDisplayStreak(state.streakCount, state.lastStudyDate);

  const totalSteps = weeks.reduce((acc, w) => acc + w.steps.length, 0);
  const completedCount = Object.keys(state.completedSteps).length;

  const frequentWrongNotes = Object.values(state.wrongNotes)
    .sort((a, b) => b.wrongCount - a.wrongCount)
    .slice(0, 10);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="soft-card rounded-2xl p-4">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-mint-500" /> 완료 스텝
          </span>
          <p className="font-en text-2xl font-black text-ink-900 mt-1">
            {completedCount} / {totalSteps}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-4">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-berry-500" /> 연속 학습일
          </span>
          <p className="font-en text-2xl font-black text-ink-900 mt-1">{streak}일</p>
        </div>
        <div className="soft-card rounded-2xl p-4">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 text-butter-500" /> 보유 / 누적 코인
          </span>
          <p className="font-en text-lg font-black text-ink-900 mt-1.5">
            {state.coins} / {state.totalCoinsEarned}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-4">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-lavender-500" /> 주간 시험 응시
          </span>
          <p className="font-en text-2xl font-black text-ink-900 mt-1">
            {state.weeklyTestHistory.length}회
          </p>
        </div>
      </div>

      {/* Step Completion by Week */}
      <div className="soft-card rounded-3xl p-5 space-y-4">
        <h2 className="text-base font-extrabold text-ink-900">스텝별 완료 현황</h2>
        {weeks.map((week) => (
          <div key={week.id} className="space-y-2.5">
            <p className="text-xs font-extrabold text-lavender-600">
              Week {week.weekNumber}: {week.title}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {week.steps.map((step) => {
                const rec = state.completedSteps[step.id];
                return (
                  <div
                    key={step.id}
                    className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                      rec
                        ? 'bg-mint-50/70 border-mint-500/30'
                        : 'bg-cream-50 border-cream-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-en text-[11px] font-black text-ink-500 block">
                        STEP {step.stepNumber}
                      </span>
                      <span className="text-xs font-bold text-ink-900 truncate block">
                        {step.title}
                      </span>
                    </div>
                    {rec ? (
                      <span className="text-xs font-extrabold text-mint-600 shrink-0">
                        완료 ({rec.bestAccuracy}%)
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-ink-300 shrink-0">미완료</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Weekly Test History */}
      <div className="soft-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-ink-900">주간 시험 점수 기록</h2>
        {state.weeklyTestHistory.length === 0 ? (
          <p className="text-xs text-ink-500 py-3">아직 응시한 주간 시험 기록이 없어요.</p>
        ) : (
          <div className="space-y-2">
            {state.weeklyTestHistory.map((attempt) => (
              <div
                key={attempt.id}
                className="rounded-2xl bg-cream-50 border border-cream-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-en text-xs font-black text-lavender-600">
                    {(() => {
                      const w = weeks.find((item) => item.id === attempt.weekId);
                      return w ? `Week ${w.weekNumber}` : attempt.weekId;
                    })()}
                  </span>
                  <p className="text-xs text-ink-500">
                    {new Date(attempt.takenAt).toLocaleString('ko-KR', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 text-ink-500">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDuration(attempt.elapsedSeconds)}
                  </span>
                  <span className="font-en text-base font-black text-berry-600">
                    {attempt.score}점
                  </span>
                  <span className="text-butter-500 font-extrabold">
                    +{attempt.coinsEarned}코인
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Frequent Wrong Answers */}
      <div className="soft-card rounded-3xl p-5 space-y-3">
        <h2 className="text-base font-extrabold text-ink-900 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 text-berry-500" />
          <span>자주 틀린 오답 목록</span>
        </h2>
        {frequentWrongNotes.length === 0 ? (
          <p className="text-xs text-ink-500 py-3">기록된 오답이 아직 없어요.</p>
        ) : (
          <div className="space-y-2">
            {frequentWrongNotes.map((note) => {
              const q = note.question;
              const preview =
                q.type === 'multiple-choice'
                  ? q.subPrompt ?? q.prompt
                  : q.type === 'fill-blank'
                    ? q.sentence
                    : q.koreanMeaning;
              const answer =
                q.type === 'multiple-choice'
                  ? q.options[q.answerIndex]
                  : q.type === 'fill-blank'
                    ? q.acceptedAnswers[0]
                    : q.correctOrder.join(' ');

              return (
                <div
                  key={note.questionId}
                  className="rounded-2xl bg-berry-50/50 border border-berry-100 px-4 py-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-berry-600">
                      오답 {note.wrongCount}회 {note.resolved ? '(복습 완료)' : '(미복습)'}
                    </span>
                    <span className="text-[11px] text-ink-500">
                      최근 답: {note.lastUserAnswer}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-ink-900">{preview}</p>
                  <p className="text-xs text-ink-700">
                    정답: <span className="font-en font-extrabold text-mint-600">{answer}</span>
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
