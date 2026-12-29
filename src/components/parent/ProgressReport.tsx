import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Lightbulb,
  Smartphone,
  Target,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getWeeks } from '../../data/curriculum';
import { formatDuration } from '../../hooks/useTimer';
import type { QuizType } from '../../types';
import { getDisplayStreak } from '../../utils/streak';
import { StudyCalendar } from './StudyCalendar';
import { WeeklyAchievementChart } from './WeeklyAchievementChart';

const QUIZ_TYPE_LABELS: Record<QuizType, string> = {
  'multiple-choice': '객관식 (뜻·문법)',
  'fill-blank': '빈칸 채우기 (철자·형태)',
  'word-order': '문장 배열 (어순)',
};

export const ProgressReport: React.FC = () => {
  const { parentState: state } = useApp();
  const [wrongFilter, setWrongFilter] = useState<'all' | 'unresolved'>('all');

  const weeks = getWeeks();
  const streak = getDisplayStreak(state.streakCount, state.lastStudyDate);

  const totalSteps = weeks.reduce((acc, w) => acc + w.steps.length, 0);
  const completedStepRecords = Object.values(state.completedSteps);
  const completedCount = completedStepRecords.length;
  const overallProgressPct = Math.round((completedCount / Math.max(1, totalSteps)) * 100);

  const avgStepAccuracy =
    completedStepRecords.length > 0
      ? Math.round(
          completedStepRecords.reduce((sum, rec) => sum + rec.bestAccuracy, 0) /
            completedStepRecords.length
        )
      : null;

  const avgTestScore =
    state.weeklyTestHistory.length > 0
      ? Math.round(
          state.weeklyTestHistory.reduce((sum, t) => sum + t.score, 0) /
            state.weeklyTestHistory.length
        )
      : null;

  const allWrongNotes = Object.values(state.wrongNotes);
  const resolvedWrongCount = allWrongNotes.filter((n) => n.resolved).length;
  const unresolvedWrongCount = allWrongNotes.length - resolvedWrongCount;
  const reviewRate =
    allWrongNotes.length > 0
      ? Math.round((resolvedWrongCount / allWrongNotes.length) * 100)
      : null;

  // Quiz type wrong breakdown
  const wrongByType: Record<QuizType, number> = {
    'multiple-choice': 0,
    'fill-blank': 0,
    'word-order': 0,
  };
  for (const note of allWrongNotes) {
    wrongByType[note.question.type] = (wrongByType[note.question.type] ?? 0) + note.wrongCount;
  }
  const totalWrongHits =
    wrongByType['multiple-choice'] + wrongByType['fill-blank'] + wrongByType['word-order'];

  // Smart coaching insights based on live progress
  const insights: string[] = [];
  if (completedCount === 0) {
    insights.push(
      `${state.settings.studentName} 학생의 첫 스텝을 응원해 주세요! Week 1 Step 1부터 하루 10분씩 시작하면 좋아요.`
    );
  } else {
    const perfectTests = state.weeklyTestHistory.filter((t) => t.score === 100).length;
    if (perfectTests > 0) {
      insights.push(
        `주간 시험에서 100점 만점을 ${perfectTests}회 달성했어요! 기본 개념을 아주 탄탄하게 이해하고 있습니다.`
      );
    }
    if (allWrongNotes.length > 0 && reviewRate === 100) {
      insights.push(
        `틀린 문제 ${allWrongNotes.length}개를 모두 스스로 복습 완료(100%)했어요! 자기주도 복습 습관이 정말 훌륭합니다.`
      );
    } else if (unresolvedWrongCount > 0) {
      insights.push(
        `현재 복습이 필요한 오답이 ${unresolvedWrongCount}개 있어요. 주간 시험 전에 오답 노트를 한 번 훑어보면 점수가 확 올라가요.`
      );
    }

    if (totalWrongHits > 0) {
      const weakestType = (Object.entries(wrongByType) as [QuizType, number][]).sort(
        (a, b) => b[1] - a[1]
      )[0];
      if (weakestType && weakestType[1] > 0) {
        if (weakestType[0] === 'fill-blank') {
          insights.push(
            `빈칸 채우기(철자·형태) 유형에서 오답 비중이 가장 높아요. 단어 카드의 '뜻 가리고 테스트'로 스펠링을 익히면 큰 도움이 돼요.`
          );
        } else if (weakestType[0] === 'word-order') {
          insights.push(
            `문장 배열(영어 어순) 유형을 조금 더 연습하면 좋아요. 만화 말풍선을 원어민 발음으로 따라 읽으면 어순 감각이 빨라져요.`
          );
        } else {
          insights.push(
            `객관식(뜻·문법) 오답이 가장 많아요. 주차별 '이번 주 단어 20개 보기'로 단어 뜻을 가볍게 복습해 보세요.`
          );
        }
      }
    }

    // Next recommended step
    const nextWeek = weeks.find((w) => w.steps.some((s) => !state.completedSteps[s.id]));
    if (nextWeek) {
      const nextStep = nextWeek.steps.find((s) => !state.completedSteps[s.id]);
      if (nextStep) {
        insights.push(
          `다음 추천 학습: Week ${nextWeek.weekNumber} Step ${nextStep.stepNumber} (${nextStep.title})`
        );
      }
    }
  }

  const displayedWrongNotes = allWrongNotes
    .filter((n) => (wrongFilter === 'unresolved' ? !n.resolved : true))
    .sort((a, b) => b.wrongCount - a.wrongCount)
    .slice(0, 15);

  // SVG Ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overallProgressPct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Overall Mastery Hero Card */}
      <div className="soft-card-tinted rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-4">
          {/* Circular Progress Ring */}
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="#F2E6DC"
                strokeWidth="9"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="url(#masteryGradient)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="masteryGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F06292" />
                  <stop offset="100%" stopColor="#7C6CF6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-en text-xl font-black text-ink-900">
                {overallProgressPct}%
              </span>
              <span className="text-[10px] font-bold text-ink-500">전체 진도</span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-berry-600 bg-white px-2.5 py-0.5 rounded-full border border-berry-200/70">
              <Target className="w-3 h-3" />
              {state.settings.studentName} 학생 종합 성취 리포트
            </span>
            <p className="text-base sm:text-lg font-extrabold text-ink-900">
              총 {totalSteps}스텝 중{' '}
              <span className="text-berry-600">{completedCount}스텝</span> 완료!
            </p>
            <p className="text-xs text-ink-500">
              최근 학습일:{' '}
              <span className="font-bold text-ink-700">
                {state.lastStudyDate ?? '아직 기록 없음'}
              </span>{' '}
              · 획득 배지{' '}
              <span className="font-bold text-lavender-600">
                {state.earnedBadges.length}개
              </span>
            </p>
          </div>
        </div>

        {/* Key Achievement Metrics */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-berry-100/80">
          <div className="rounded-2xl bg-white/95 border border-cream-200 p-3 text-center">
            <span className="text-[11px] font-bold text-ink-500 block">평균 스텝 정답률</span>
            <span className="font-en text-lg sm:text-xl font-black text-lavender-600 mt-0.5 block">
              {avgStepAccuracy !== null ? `${avgStepAccuracy}%` : '-'}
            </span>
          </div>
          <div className="rounded-2xl bg-white/95 border border-cream-200 p-3 text-center">
            <span className="text-[11px] font-bold text-ink-500 block">주간 시험 평균</span>
            <span className="font-en text-lg sm:text-xl font-black text-berry-600 mt-0.5 block">
              {avgTestScore !== null ? `${avgTestScore}점` : '-'}
            </span>
          </div>
          <div className="rounded-2xl bg-white/95 border border-cream-200 p-3 text-center">
            <span className="text-[11px] font-bold text-ink-500 block">오답 복습 완료율</span>
            <span className="font-en text-lg sm:text-xl font-black text-mint-600 mt-0.5 block">
              {reviewRate !== null ? `${reviewRate}%` : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="soft-card rounded-2xl p-3.5">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-mint-500" /> 완료 스텝
          </span>
          <p className="font-en text-xl font-black text-ink-900 mt-1">
            {completedCount} / {totalSteps}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-3.5">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-berry-500" /> 연속 / 총 학습일
          </span>
          <p className="font-en text-xl font-black text-ink-900 mt-1">
            {streak}일 / {state.studyDates.length}일
          </p>
        </div>
        <div className="soft-card rounded-2xl p-3.5">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 text-butter-500" /> 보유 / 누적 코인
          </span>
          <p className="font-en text-lg font-black text-ink-900 mt-1">
            {state.coins} / {state.totalCoinsEarned}
          </p>
        </div>
        <div className="soft-card rounded-2xl p-3.5">
          <span className="text-xs font-bold text-ink-500 flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-lavender-500" /> 주간 시험 응시
          </span>
          <p className="font-en text-xl font-black text-ink-900 mt-1">
            {state.weeklyTestHistory.length}회
          </p>
        </div>
      </div>

      {/* Smart Parent Insights & Quiz Type Breakdown */}
      <div className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-butter-50 text-butter-500 flex items-center justify-center">
            <Lightbulb className="w-4 h-4" />
          </div>
          <h2 className="text-base font-extrabold text-ink-900">맞춤 학습 분석 & 코칭 팁</h2>
        </div>

        <ul className="space-y-2">
          {insights.map((tip, idx) => (
            <li
              key={idx}
              className="rounded-2xl bg-cream-50 border border-cream-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-ink-700 leading-relaxed flex items-start gap-2"
            >
              <span className="text-berry-500 font-black">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>

        {totalWrongHits > 0 && (
          <div className="pt-2 border-t border-cream-200 space-y-2">
            <span className="text-xs font-extrabold text-ink-700 block">
              유형별 오답 분포 (총 {totalWrongHits}회)
            </span>
            <div className="space-y-2">
              {(Object.keys(QUIZ_TYPE_LABELS) as QuizType[]).map((type) => {
                const count = wrongByType[type];
                const pct = Math.round((count / totalWrongHits) * 100);
                return (
                  <div key={type} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-ink-700">{QUIZ_TYPE_LABELS[type]}</span>
                      <span className="font-en text-ink-500">
                        {count}회 ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-cream-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-berry-400 to-lavender-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Per-Week Progress & Step Accuracy Chart */}
      <WeeklyAchievementChart weeks={weeks} state={state} />

      {/* Monthly Study Attendance Calendar */}
      <StudyCalendar
        studyDates={state.studyDates}
        lastStudyDate={state.lastStudyDate}
      />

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
                  <div className="flex items-center gap-1.5">
                    <span className="font-en text-xs font-black text-lavender-600">
                      {(() => {
                        const w = weeks.find((item) => item.id === attempt.weekId);
                        return w ? `Week ${w.weekNumber}` : attempt.weekId;
                      })()}
                    </span>
                    {attempt.earnedTrophy && (
                      <span className="text-[11px] font-extrabold text-butter-500 bg-butter-50 px-2 py-0.5 rounded-full">
                        🏆 만점
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-500 mt-0.5">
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
                    {attempt.score}점 ({attempt.correctCount}/{attempt.totalQuestions})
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink-900 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-berry-500" />
            <span>자주 틀린 오답 목록 ({allWrongNotes.length})</span>
          </h2>

          {allWrongNotes.length > 0 && (
            <div className="inline-flex items-center rounded-full bg-cream-100 p-1 border border-cream-200">
              <button
                type="button"
                onClick={() => setWrongFilter('all')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold cursor-pointer ${
                  wrongFilter === 'all' ? 'bg-white text-ink-900 shadow-2xs' : 'text-ink-500'
                }`}
              >
                전체 ({allWrongNotes.length})
              </button>
              <button
                type="button"
                onClick={() => setWrongFilter('unresolved')}
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold cursor-pointer ${
                  wrongFilter === 'unresolved'
                    ? 'bg-white text-berry-600 shadow-2xs'
                    : 'text-ink-500'
                }`}
              >
                미복습 ({unresolvedWrongCount})
              </button>
            </div>
          )}
        </div>

        {displayedWrongNotes.length === 0 ? (
          <div className="rounded-2xl bg-mint-50/60 border border-mint-100 p-4 text-center">
            <p className="text-xs font-bold text-mint-600 flex items-center justify-center gap-1.5">
              <BookOpenCheck className="w-4 h-4" />
              {wrongFilter === 'unresolved'
                ? '미복습 오답이 0개예요! 모든 오답을 복습 완료했습니다.'
                : '기록된 오답이 아직 없어요.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayedWrongNotes.map((note) => {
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
                  className={`rounded-2xl px-4 py-3 space-y-1 border ${
                    note.resolved
                      ? 'bg-cream-50 border-cream-200'
                      : 'bg-berry-50/55 border-berry-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                          note.resolved
                            ? 'bg-mint-100 text-mint-600'
                            : 'bg-berry-100 text-berry-600'
                        }`}
                      >
                        {note.resolved ? '복습 완료' : `미복습 · 오답 ${note.wrongCount}회`}
                      </span>
                      <span className="text-[11px] font-bold text-ink-500">
                        {QUIZ_TYPE_LABELS[q.type]}
                      </span>
                    </div>
                    <span className="text-[11px] text-ink-500">
                      최근 답: <strong className="text-berry-600">{note.lastUserAnswer}</strong>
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

      {/* Multi-device Parent Tip */}
      <div className="rounded-2xl bg-lavender-50/70 border border-lavender-200/70 px-4 py-3 flex items-start gap-2.5">
        <Smartphone className="w-4 h-4 text-lavender-600 shrink-0 mt-0.5" />
        <p className="text-xs text-ink-700 leading-relaxed">
          <strong className="text-lavender-600">부모님 팁:</strong> 부모님 Google 계정으로
          로그인하시면 아진이 휴대폰의 학습 기록·주간 시험 점수·교환 쿠폰이 실시간으로 자동
          연결되어 언제 어디서나 확인하고 [지급 완료] 처리할 수 있어요.
        </p>
      </div>
    </div>
  );
};
