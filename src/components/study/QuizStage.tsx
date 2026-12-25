import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Sparkles, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { QuizQuestion } from '../../types';
import { fireSmallCelebration } from '../../utils/confetti';
import { checkQuizAnswer } from '../../utils/testGenerator';
import { ProgressBar } from '../common/ProgressBar';
import { TtsButton } from '../common/TtsButton';
import { WordOrderQuiz } from './WordOrderQuiz';

interface QuizStageProps {
  weekId: string;
  stepId: string;
  quizzes: QuizQuestion[];
  onComplete: (correctCount: number, totalCount: number) => void;
}

const PRAISE_MESSAGES = [
  '정답이에요! 정말 멋져요! 🎉',
  '완벽해요! 실력이 쑥쑥 늘고 있어요! ✨',
  '정확하게 맞혔어요! 최고야! 🌟',
  '브라보! 아주 잘 풀었어요! 💖',
];

export const QuizStage: React.FC<QuizStageProps> = ({
  weekId,
  stepId,
  quizzes,
  onComplete,
}) => {
  const { recordWrongAnswer } = useApp();
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Per-question answer states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [blankText, setBlankText] = useState('');
  const [wordOrderIndices, setWordOrderIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);

  // Feedback state after submitting current question
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    correctAnswer: string;
    praise?: string;
  } | null>(null);

  const question = quizzes[index];
  const progress = Math.round(((index + (feedback ? 1 : 0)) / quizzes.length) * 100);

  const canSubmit =
    question.type === 'multiple-choice'
      ? selectedOption !== null
      : question.type === 'fill-blank'
        ? blankText.trim().length > 0
        : wordOrderIndices.length === question.words.length;

  const handleCheck = () => {
    if (feedback || !canSubmit) return;

    let userAnswer: string | number | string[];
    if (question.type === 'multiple-choice') {
      userAnswer = selectedOption ?? -1;
    } else if (question.type === 'fill-blank') {
      userAnswer = blankText;
    } else {
      userAnswer = wordOrderIndices.map((i) => question.words[i]);
    }

    const result = checkQuizAnswer(question, userAnswer);
    if (result.isCorrect) {
      setCorrectCount((prev) => prev + 1);
      fireSmallCelebration();
      setFeedback({
        isCorrect: true,
        correctAnswer: result.displayCorrectAnswer,
        praise: PRAISE_MESSAGES[index % PRAISE_MESSAGES.length],
      });
    } else {
      recordWrongAnswer(weekId, question, result.displayUserAnswer, stepId);
      setFeedback({
        isCorrect: false,
        correctAnswer: result.displayCorrectAnswer,
      });
    }
  };

  const handleNext = () => {
    if (index < quizzes.length - 1) {
      setIndex((prev) => prev + 1);
      setSelectedOption(null);
      setBlankText('');
      setWordOrderIndices([]);
      setShowHint(false);
      setFeedback(null);
    } else {
      onComplete(correctCount, quizzes.length);
    }
  };

  const typeBadgeLabel =
    question.type === 'multiple-choice'
      ? '객관식 퀴즈'
      : question.type === 'fill-blank'
        ? '빈칸 채우기'
        : '문장 배열하기';

  return (
    <div className="space-y-4 animate-pop">
      {/* Quiz progress header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-lavender-600 bg-lavender-50 border border-lavender-100 px-3 py-1 rounded-full">
            2단계 · 확인 퀴즈 ({index + 1} / {quizzes.length})
          </span>
          <span className="text-ink-500">{typeBadgeLabel}</span>
        </div>
        <ProgressBar value={progress} color="lavender" height="sm" />
      </div>

      {/* Question Card */}
      <div
        key={question.id}
        className={`soft-card rounded-3xl p-5 sm:p-6 space-y-5 animate-pop ${
          feedback && !feedback.isCorrect ? 'animate-shake' : ''
        }`}
      >
        <div>
          <p className="text-sm font-bold text-ink-500">{question.prompt}</p>

          {question.type === 'multiple-choice' && question.subPrompt && (
            <div className="mt-3 rounded-2xl bg-cream-50 border border-cream-200 p-4 flex items-center justify-between gap-3">
              <p className="font-en text-xl sm:text-2xl font-extrabold text-ink-900">
                {question.subPrompt}
              </p>
              {question.audioText && (
                <TtsButton text={question.audioText} size="sm" label="듣기" className="shrink-0" />
              )}
            </div>
          )}

          {question.type === 'fill-blank' && (
            <div className="mt-3 rounded-2xl bg-cream-50 border border-cream-200 p-4 space-y-1.5">
              <p className="font-en text-lg sm:text-xl font-extrabold text-ink-900 leading-relaxed">
                {question.sentence.split('___').map((part, i, arr) => (
                  <React.Fragment key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span className="inline-block min-w-[72px] mx-1 px-2.5 py-0.5 rounded-lg bg-berry-100/80 text-berry-600 border border-berry-200 text-center">
                        {blankText.trim() || '___'}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>
              <p className="text-sm text-ink-500 font-medium">{question.translation}</p>
            </div>
          )}

          {question.type === 'word-order' && (
            <div className="mt-3 rounded-2xl bg-berry-50/70 border border-berry-100 p-4">
              <span className="text-[11px] font-extrabold text-berry-600 block">우리말 뜻</span>
              <p className="text-base sm:text-lg font-extrabold text-ink-900 mt-0.5">
                {question.koreanMeaning}
              </p>
            </div>
          )}
        </div>

        {/* Answer Input Area */}
        {question.type === 'multiple-choice' && (
          <div className="grid grid-cols-1 gap-2.5">
            {question.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOpt = feedback && idx === question.answerIndex;
              const isWrongSelected = feedback && isSelected && !feedback.isCorrect;

              let styleClass =
                'bg-white border-cream-200 text-ink-900 hover:border-lavender-400 hover:bg-lavender-50/40';
              if (isCorrectOpt) {
                styleClass = 'bg-mint-50 border-mint-500 text-mint-600';
              } else if (isWrongSelected) {
                styleClass = 'bg-red-50 border-red-400 text-red-600';
              } else if (isSelected) {
                styleClass = 'bg-lavender-50 border-lavender-500 text-lavender-600';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => setSelectedOption(idx)}
                  className={`tap-btn min-h-[54px] w-full text-left px-4 py-3 rounded-2xl border-2 font-bold text-base flex items-center gap-3 cursor-pointer disabled:cursor-default transition-all ${styleClass}`}
                >
                  <span className="w-7 h-7 rounded-full bg-cream-100 text-ink-700 text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-en">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {question.type === 'fill-blank' && (
          <div className="space-y-3">
            <input
              type="text"
              value={blankText}
              disabled={Boolean(feedback)}
              onChange={(e) => setBlankText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canSubmit && !feedback) {
                  handleCheck();
                }
              }}
              placeholder="정답을 영어로 입력해 보세요"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="font-en w-full h-14 px-4 rounded-2xl bg-white border-2 border-cream-200 focus:border-lavender-500 focus:outline-none text-lg font-extrabold text-ink-900 placeholder:font-sans placeholder:text-sm placeholder:font-medium placeholder:text-ink-300"
            />

            {question.wordBank && question.wordBank.length > 0 && !feedback && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-ink-500">빠른 선택:</span>
                {question.wordBank.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setBlankText(chip)}
                    className={`tap-btn font-en px-3.5 py-1.5 rounded-xl border text-sm font-extrabold cursor-pointer ${
                      blankText.trim().toLowerCase() === chip.toLowerCase()
                        ? 'bg-lavender-500 border-lavender-500 text-white'
                        : 'bg-cream-50 border-cream-200 text-ink-700 hover:border-lavender-300'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {question.type === 'word-order' && (
          <WordOrderQuiz
            words={question.words}
            selectedIndices={wordOrderIndices}
            disabled={Boolean(feedback)}
            onChangeSelected={setWordOrderIndices}
          />
        )}

        {/* Hint toggle before submitting */}
        {!feedback && (
          <div>
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500 hover:text-lavender-600 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showHint ? '힌트 숨기기' : '힌트 살짝 보기'}</span>
            </button>
            {showHint && (
              <div className="mt-2 rounded-2xl bg-butter-50 border border-butter-100 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-ink-700">
                💡 {question.hint}
              </div>
            )}
          </div>
        )}

        {/* Instant Feedback Panel */}
        {feedback && (
          <div
            className={`rounded-2xl p-4 space-y-2 border animate-pop ${
              feedback.isCorrect
                ? 'bg-mint-50 border-mint-500/40'
                : 'bg-berry-50 border-berry-400/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-mint-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-berry-600 shrink-0" />
                )}
                <span
                  className={`text-sm sm:text-base font-extrabold ${
                    feedback.isCorrect ? 'text-mint-600' : 'text-berry-600'
                  }`}
                >
                  {feedback.isCorrect ? feedback.praise : '아쉬워요! 다시 한 번 확인해 볼까요?'}
                </span>
              </div>
              {!feedback.isCorrect && (
                <span className="text-[11px] font-bold bg-white px-2.5 py-0.5 rounded-full text-berry-600 border border-berry-200 shrink-0">
                  오답 노트 저장됨
                </span>
              )}
            </div>

            {!feedback.isCorrect && (
              <p className="text-sm font-bold text-ink-900">
                정답:{' '}
                <span className="font-en text-berry-600 underline decoration-berry-200 decoration-2 underline-offset-4">
                  {feedback.correctAnswer}
                </span>
              </p>
            )}

            <p className="text-xs sm:text-sm text-ink-700 leading-relaxed">
              <span className="font-bold">해설:</span> {question.explanation}
            </p>
            {!feedback.isCorrect && (
              <p className="text-xs text-ink-500">
                <span className="font-bold">힌트:</span> {question.hint}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Action Button */}
      {!feedback ? (
        <button
          type="button"
          id="quiz-submit-btn"
          disabled={!canSubmit}
          onClick={handleCheck}
          className="tap-btn w-full h-14 rounded-2xl bg-gradient-to-r from-berry-500 to-lavender-500 text-white text-base font-extrabold shadow-md shadow-berry-200 disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-5 h-5" />
          <span>정답 확인하기</span>
        </button>
      ) : (
        <button
          type="button"
          id="quiz-next-btn"
          onClick={handleNext}
          className="tap-btn w-full h-14 rounded-2xl bg-ink-900 text-white text-base font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{index < quizzes.length - 1 ? '다음 문제로' : '스텝 완료하기'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
