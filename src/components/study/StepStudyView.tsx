import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getStepById } from '../../data/curriculum';
import type { BadgeInfo } from '../../types';
import { ConceptVocabStage } from './ConceptVocabStage';
import { QuizStage } from './QuizStage';
import { StepCompleteStage } from './StepCompleteStage';

interface StepStudyViewProps {
  weekId: string;
  stepId: string;
  onExit: () => void;
}

type Stage = 'concept' | 'quiz' | 'complete';

export const StepStudyView: React.FC<StepStudyViewProps> = ({
  weekId,
  stepId,
  onExit,
}) => {
  const { completeStep } = useApp();
  const data = getStepById(weekId, stepId);

  const [stage, setStage] = useState<Stage>('concept');
  const [completionInfo, setCompletionInfo] = useState<{
    correctCount: number;
    totalCount: number;
    isFirstCompletion: boolean;
    coinsAwarded: number;
    badgeAwarded: BadgeInfo | null;
  } | null>(null);

  if (!data) {
    return (
      <div className="soft-card rounded-3xl p-8 text-center">
        <p className="text-ink-700 font-bold">학습 데이터를 찾을 수 없어요.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 px-5 py-2.5 rounded-xl bg-berry-500 text-white font-bold cursor-pointer"
        >
          홈으로 돌아가기
        </button>
      </div>
    );
  }

  const { week, step } = data;

  const handleQuizComplete = (correctCount: number, totalCount: number) => {
    const accuracy = Math.round((correctCount / Math.max(1, totalCount)) * 100);
    const result = completeStep(week.id, step.id, step.badge, accuracy);
    setCompletionInfo({
      correctCount,
      totalCount,
      isFirstCompletion: result.isFirstCompletion,
      coinsAwarded: result.coinsAwarded,
      badgeAwarded: result.badgeAwarded,
    });
    setStage('complete');
  };

  return (
    <div className="space-y-4">
      {/* Top Study Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="tap-btn inline-flex items-center gap-1.5 text-sm font-bold text-ink-500 hover:text-ink-900 bg-white border border-cream-200 px-3.5 py-2 rounded-2xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>나가기</span>
        </button>

        <div className="text-right min-w-0">
          <span className="font-en text-xs font-black text-berry-600 block">
            Week {week.weekNumber} · Step {step.stepNumber}
          </span>
          <h1 className="text-sm sm:text-base font-extrabold text-ink-900 truncate">
            {step.title}
          </h1>
        </div>
      </div>

      {/* 3-Stage Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { key: 'concept', label: '1. 개념 & 단어' },
          { key: 'quiz', label: '2. 확인 퀴즈' },
          { key: 'complete', label: '3. 완료 보상' },
        ].map((item) => {
          const active = stage === item.key;
          const passed =
            (stage === 'quiz' && item.key === 'concept') ||
            (stage === 'complete' && item.key !== 'complete');
          return (
            <div
              key={item.key}
              className={`rounded-2xl py-2 px-2 text-center text-xs font-extrabold transition-all ${
                active
                  ? 'bg-berry-500 text-white shadow-xs'
                  : passed
                    ? 'bg-mint-100 text-mint-600'
                    : 'bg-cream-100 text-ink-300'
              }`}
            >
              {item.label}
            </div>
          );
        })}
      </div>

      {stage === 'concept' && (
        <ConceptVocabStage step={step} onFinishStage={() => setStage('quiz')} />
      )}

      {stage === 'quiz' && (
        <QuizStage
          weekId={week.id}
          stepId={step.id}
          quizzes={step.quizzes}
          onComplete={handleQuizComplete}
        />
      )}

      {stage === 'complete' && completionInfo && (
        <StepCompleteStage
          step={step}
          correctCount={completionInfo.correctCount}
          totalCount={completionInfo.totalCount}
          isFirstCompletion={completionInfo.isFirstCompletion}
          coinsAwarded={completionInfo.coinsAwarded}
          badgeAwarded={completionInfo.badgeAwarded}
          onFinishToHome={onExit}
        />
      )}
    </div>
  );
};
