import React, { useEffect } from 'react';
import { CheckCircle2, Clock, Coins, Home, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { formatDuration } from '../../hooks/useTimer';
import type { QuizQuestion, WeekCurriculum } from '../../types';
import { fireBigCelebration } from '../../utils/confetti';

export interface GradedTestItem {
  question: QuizQuestion;
  isCorrect: boolean;
  displayUserAnswer: string;
  displayCorrectAnswer: string;
}

interface TestResultViewProps {
  week: WeekCurriculum;
  score: number;
  correctCount: number;
  totalQuestions: number;
  elapsedSeconds: number;
  coinsAwarded: number;
  earnedTrophy: boolean;
  tierLabel: string;
  gradedItems: GradedTestItem[];
  onRetry: () => void;
  onExit: () => void;
}

export const TestResultView: React.FC<TestResultViewProps> = ({
  week,
  score,
  correctCount,
  totalQuestions,
  elapsedSeconds,
  coinsAwarded,
  earnedTrophy,
  tierLabel,
  gradedItems,
  onRetry,
  onExit,
}) => {
  useEffect(() => {
    if (score >= 80) {
      fireBigCelebration();
    }
  }, [score]);

  return (
    <div className="space-y-5 animate-pop">
      {/* Score Summary Card */}
      <div className="soft-card-tinted rounded-3xl p-6 text-center space-y-4">
        <div
          className={`w-32 h-32 mx-auto rounded-3xl p-1.5 shadow-lg ${
            score >= 80
              ? 'bg-gradient-to-br from-butter-400 via-berry-400 to-lavender-500 animate-float'
              : 'bg-gradient-to-br from-lavender-400 to-mint-500'
          }`}
        >
          <img
            src={score >= 80 ? '/images/ajin-celebrate.jpg' : '/images/ajin-cheer.jpg'}
            alt={score >= 80 ? '시험 성적을 축하하는 아진이' : '응원하는 아진이'}
            className="w-full h-full rounded-[20px] object-cover bg-white"
          />
        </div>

        <div>
          <span className="font-en text-xs font-black uppercase text-berry-600 bg-berry-50 px-3 py-1 rounded-full">
            Week {week.weekNumber} Weekly Test 결과
          </span>
          <h2 className="font-en text-5xl font-black text-ink-900 mt-3">
            {score}
            <span className="text-2xl font-extrabold text-ink-500 ml-1">점</span>
          </h2>
          <p className="text-base font-extrabold text-berry-600 mt-1">{tierLabel}</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2.5 pt-2">
          <div className="rounded-2xl bg-white border border-cream-200 p-3">
            <span className="text-[11px] font-bold text-ink-500 block">정답 수</span>
            <span className="font-en text-lg font-black text-ink-900">
              {correctCount}/{totalQuestions}
            </span>
          </div>
          <div className="rounded-2xl bg-white border border-cream-200 p-3">
            <span className="text-[11px] font-bold text-ink-500 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> 소요 시간
            </span>
            <span className="font-en text-lg font-black text-ink-900">
              {formatDuration(elapsedSeconds)}
            </span>
          </div>
          <div className="rounded-2xl bg-butter-50 border border-butter-100 p-3">
            <span className="text-[11px] font-bold text-ink-500 flex items-center justify-center gap-1">
              <Coins className="w-3 h-3 text-butter-500" /> 획득 코인
            </span>
            <span className="font-en text-lg font-black text-butter-500">
              +{coinsAwarded}
            </span>
          </div>
        </div>

        {earnedTrophy && (
          <div className="rounded-2xl bg-gradient-to-r from-butter-50 to-berry-50 border border-butter-400/50 p-3.5 flex items-center justify-center gap-2.5">
            <Trophy className="w-5 h-5 text-butter-500 shrink-0" />
            <span className="text-sm font-extrabold text-ink-900">
              축하해요! &lsquo;{week.trophyBadge.name}&rsquo; 배지를 획득했어요!
            </span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="tap-btn flex-1 h-13 rounded-2xl bg-white border-2 border-lavender-200 text-lavender-600 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>다시 도전하기</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="tap-btn flex-1 h-13 rounded-2xl bg-gradient-to-r from-berry-500 to-lavender-500 text-white text-sm font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>학습 맵으로</span>
          </button>
        </div>
      </div>

      {/* Per-Question Detailed Review */}
      <div className="space-y-3">
        <h3 className="text-base font-extrabold text-ink-900 px-1">
          문항별 채점 결과 및 해설
        </h3>

        {gradedItems.map((item, idx) => (
          <article
            key={`${item.question.id}-${idx}`}
            className={`soft-card rounded-3xl p-4 sm:p-5 space-y-2.5 border-l-4 ${
              item.isCorrect ? 'border-l-mint-500' : 'border-l-berry-500'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-en text-xs font-black text-ink-500">
                Q{idx + 1}
              </span>
              {item.isCorrect ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-mint-600 bg-mint-50 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 정답
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-berry-600 bg-berry-50 px-2.5 py-0.5 rounded-full">
                  <XCircle className="w-3.5 h-3.5" /> 오답 (오답 노트 저장)
                </span>
              )}
            </div>

            <p className="text-sm font-bold text-ink-900">{item.question.prompt}</p>

            {item.question.type === 'multiple-choice' && item.question.subPrompt && (
              <p className="font-en text-sm font-bold text-ink-700 bg-cream-50 px-3 py-2 rounded-xl">
                {item.question.subPrompt}
              </p>
            )}
            {item.question.type === 'fill-blank' && (
              <p className="font-en text-sm font-bold text-ink-700 bg-cream-50 px-3 py-2 rounded-xl">
                {item.question.sentence} ({item.question.translation})
              </p>
            )}
            {item.question.type === 'word-order' && (
              <p className="text-sm font-bold text-ink-700 bg-cream-50 px-3 py-2 rounded-xl">
                {item.question.koreanMeaning}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
              <div className="rounded-xl bg-cream-50 px-3 py-2">
                <span className="text-ink-500 font-bold">내가 쓴 답: </span>
                <span
                  className={`font-en font-extrabold ${
                    item.isCorrect ? 'text-mint-600' : 'text-berry-600'
                  }`}
                >
                  {item.displayUserAnswer}
                </span>
              </div>
              <div className="rounded-xl bg-mint-50/70 px-3 py-2">
                <span className="text-ink-500 font-bold">정답: </span>
                <span className="font-en font-extrabold text-mint-600">
                  {item.displayCorrectAnswer}
                </span>
              </div>
            </div>

            <p className="text-xs text-ink-700 leading-relaxed pt-1">
              <span className="font-bold text-lavender-600">해설:</span> {item.question.explanation}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
};
