import React, { useEffect } from 'react';
import { Coins, Home, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { BadgeInfo, StepCurriculum } from '../../types';
import { fireBigCelebration } from '../../utils/confetti';
import { getFriendlyCallName } from '../../utils/korean';

interface StepCompleteStageProps {
  step: StepCurriculum;
  correctCount: number;
  totalCount: number;
  isFirstCompletion: boolean;
  coinsAwarded: number;
  badgeAwarded: BadgeInfo | null;
  onFinishToHome: () => void;
}

export const StepCompleteStage: React.FC<StepCompleteStageProps> = ({
  step,
  correctCount,
  totalCount,
  isFirstCompletion,
  coinsAwarded,
  badgeAwarded,
  onFinishToHome,
}) => {
  const { state } = useApp();
  const accuracy = Math.round((correctCount / Math.max(1, totalCount)) * 100);
  const callName = getFriendlyCallName(state.settings.studentName);

  useEffect(() => {
    fireBigCelebration();
  }, []);

  return (
    <div className="soft-card-tinted rounded-3xl p-6 sm:p-8 text-center space-y-6 animate-pop">
      <div className="w-36 h-36 mx-auto rounded-3xl p-1.5 bg-gradient-to-br from-butter-400 via-berry-400 to-lavender-500 shadow-lg shadow-berry-200 animate-float">
        <img
          src="/images/ajin-celebrate.jpg"
          alt="스텝 완료를 축하하는 아진이 캐릭터"
          className="w-full h-full rounded-[20px] object-cover bg-white"
        />
      </div>

      <div>
        <span className="font-en inline-flex items-center gap-1 text-xs font-black uppercase text-mint-600 bg-mint-50 border border-mint-100 px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5" />
          Step {step.stepNumber} Clear!
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-900 mt-3">
          정말 잘했어, {callName}!
        </h2>
        <p className="text-sm text-ink-500 mt-1.5">
          {step.title} 학습을 완료했어요.
          {step.stepNumber < 5
            ? (() => {
                const nextNum = step.stepNumber + 1;
                const hasBatchim = [1, 3, 6, 7, 8, 10].includes(nextNum % 10);
                return ` 이제 Step ${nextNum}${hasBatchim ? '이' : '가'} 열렸어요!`;
              })()
            : ' 이제 주간 시험에 도전할 수 있어요!'}
        </p>
      </div>

      {/* Rewards Grid */}
      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
        <div className="rounded-2xl bg-white border border-butter-100 p-4 shadow-2xs">
          <Coins className="w-6 h-6 text-butter-500 mx-auto" />
          <span className="block text-xs font-bold text-ink-500 mt-1.5">획득 코인</span>
          <span className="font-en text-2xl font-black text-ink-900">
            {isFirstCompletion ? `+${coinsAwarded}` : '복습 완료'}
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-lavender-100 p-4 shadow-2xs">
          <span className="text-2xl leading-none block">{step.badge.icon}</span>
          <span className="block text-xs font-bold text-ink-500 mt-1.5">스텝 배지</span>
          <span className="text-sm font-extrabold text-lavender-600 block mt-0.5">
            {badgeAwarded ? `${badgeAwarded.name} 획득!` : step.badge.name}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-cream-50 border border-cream-200 py-3 px-4 max-w-sm mx-auto">
        <span className="text-xs font-bold text-ink-500">퀴즈 정답률</span>
        <p className="font-en text-lg font-extrabold text-ink-900 mt-0.5">
          {correctCount} / {totalCount} ({accuracy}%)
        </p>
      </div>

      <button
        type="button"
        id="step-complete-home-btn"
        onClick={onFinishToHome}
        className="tap-btn w-full max-w-sm mx-auto h-14 rounded-2xl bg-gradient-to-r from-berry-500 to-lavender-500 text-white text-base font-extrabold shadow-lg shadow-berry-200 flex items-center justify-center gap-2 cursor-pointer"
      >
        <Home className="w-5 h-5" />
        <span>학습 맵으로 돌아가기</span>
      </button>
    </div>
  );
};
