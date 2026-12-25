import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCheck, Clock, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getWeekById } from '../../data/curriculum';
import { formatDuration, useTimer } from '../../hooks/useTimer';
import type { QuizQuestion } from '../../types';
import { checkQuizAnswer, generateWeeklyTestQuestions } from '../../utils/testGenerator';
import { ProgressBar } from '../common/ProgressBar';
import { TtsButton } from '../common/TtsButton';
import { WordOrderQuiz } from '../study/WordOrderQuiz';
import { TestResultView, type GradedTestItem } from './TestResultView';

interface WeeklyTestViewProps {
  weekId: string;
  onExit: () => void;
}

type AnswerValue = number | string | number[];

export const WeeklyTestView: React.FC<WeeklyTestViewProps> = ({ weekId, onExit }) => {
  const { state, submitWeeklyTest } = useApp();
  const week = getWeekById(weekId);

  const [attemptSeed, setAttemptSeed] = useState(0);
  const questions = useMemo<QuizQuestion[]>(() => {
    if (!week) return [];
    // Include attemptSeed to reshuffle on retry
    void attemptSeed;
    return generateWeeklyTestQuestions(week, state.wrongNotes, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week, attemptSeed]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    correctCount: number;
    elapsedSeconds: number;
    coinsAwarded: number;
    earnedTrophy: boolean;
    tierLabel: string;
    gradedItems: GradedTestItem[];
  } | null>(null);

  const elapsedSeconds = useTimer(!submittedResult);

  if (!week || questions.length === 0) {
    return (
      <div className="soft-card rounded-3xl p-8 text-center">
        <p className="font-bold text-ink-700">주간 시험 데이터를 찾을 수 없어요.</p>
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

  if (submittedResult) {
    return (
      <TestResultView
        week={week}
        score={submittedResult.score}
        correctCount={submittedResult.correctCount}
        totalQuestions={questions.length}
        elapsedSeconds={submittedResult.elapsedSeconds}
        coinsAwarded={submittedResult.coinsAwarded}
        earnedTrophy={submittedResult.earnedTrophy}
        tierLabel={submittedResult.tierLabel}
        gradedItems={submittedResult.gradedItems}
        onRetry={() => {
          setAnswers({});
          setCurrentIndex(0);
          setSubmittedResult(null);
          setAttemptSeed((s) => s + 1);
        }}
        onExit={onExit}
      />
    );
  }

  const question = questions[currentIndex];
  const currentAnswer = answers[question.id];

  const isQuestionAnswered = (q: QuizQuestion): boolean => {
    const val = answers[q.id];
    if (q.type === 'multiple-choice') return typeof val === 'number';
    if (q.type === 'fill-blank') return typeof val === 'string' && val.trim().length > 0;
    return Array.isArray(val) && val.length === q.words.length;
  };

  const answeredCount = questions.filter(isQuestionAnswered).length;
  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);

  const handleSubmitTest = () => {
    let correctCount = 0;
    const wrongEntries: { question: QuizQuestion; userAnswer: string }[] = [];
    const gradedItems: GradedTestItem[] = [];

    for (const q of questions) {
      const raw = answers[q.id];
      let normalizedInput: string | number | string[];
      if (q.type === 'multiple-choice') {
        normalizedInput = typeof raw === 'number' ? raw : -1;
      } else if (q.type === 'fill-blank') {
        normalizedInput = typeof raw === 'string' ? raw : '';
      } else {
        normalizedInput = Array.isArray(raw) ? raw.map((idx) => q.words[idx]) : [];
      }

      const graded = checkQuizAnswer(q, normalizedInput);
      if (graded.isCorrect) {
        correctCount += 1;
      } else {
        wrongEntries.push({ question: q, userAnswer: graded.displayUserAnswer });
      }
      gradedItems.push({
        question: q,
        isCorrect: graded.isCorrect,
        displayUserAnswer: graded.displayUserAnswer,
        displayCorrectAnswer: graded.displayCorrectAnswer,
      });
    }

    const score = Math.round((correctCount / questions.length) * 100);
    const res = submitWeeklyTest({
      weekId: week.id,
      score,
      correctCount,
      totalQuestions: questions.length,
      elapsedSeconds,
      wrongEntries,
    });

    setSubmittedResult({
      score,
      correctCount,
      elapsedSeconds,
      coinsAwarded: res.coinsAwarded,
      earnedTrophy: res.attempt.earnedTrophy,
      tierLabel: res.tierLabel,
      gradedItems,
    });
  };

  return (
    <div className="space-y-4">
      {/* Top Bar with Timer */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="tap-btn inline-flex items-center gap-1.5 text-sm font-bold text-ink-500 hover:text-ink-900 bg-white border border-cream-200 px-3.5 py-2 rounded-2xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>나가기</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-butter-50 border border-butter-400/40 px-3.5 py-1.5">
          <Clock className="w-4 h-4 text-butter-500" />
          <span className="font-en text-sm font-black text-ink-900">
            {formatDuration(elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* Progress Bar & Title */}
      <div className="soft-card rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="inline-flex items-center gap-1.5 text-berry-600">
            <Trophy className="w-4 h-4 text-butter-500" />
            Week {week.weekNumber} 주간 시험
          </span>
          <span className="font-en text-ink-700">
            {currentIndex + 1} / {questions.length} (완료 {answeredCount})
          </span>
        </div>
        <ProgressBar value={progress} color="butter" height="sm" />

        {/* Question number quick dots */}
        <div className="grid grid-cols-10 gap-1">
          {questions.map((q, idx) => {
            const answered = isQuestionAnswered(q);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-7 rounded-lg font-en text-xs font-extrabold cursor-pointer transition-all ${
                  isCurrent
                    ? 'bg-berry-500 text-white shadow-xs'
                    : answered
                      ? 'bg-mint-100 text-mint-600'
                      : 'bg-cream-100 text-ink-500'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      <div key={question.id} className="soft-card rounded-3xl p-5 sm:p-6 space-y-5 animate-pop">
        <div>
          <span className="font-en inline-block text-xs font-black text-lavender-600 bg-lavender-50 px-2.5 py-0.5 rounded-full mb-2">
            문제 {currentIndex + 1}
          </span>
          <p className="text-sm sm:text-base font-bold text-ink-900">{question.prompt}</p>

          {question.type === 'multiple-choice' && question.subPrompt && (
            <div className="mt-3 rounded-2xl bg-cream-50 border border-cream-200 p-4 flex items-center justify-between gap-3">
              <p className="font-en text-lg sm:text-xl font-extrabold text-ink-900">
                {question.subPrompt}
              </p>
              {question.audioText && (
                <TtsButton text={question.audioText} size="sm" label="듣기" className="shrink-0" />
              )}
            </div>
          )}

          {question.type === 'fill-blank' && (
            <div className="mt-3 rounded-2xl bg-cream-50 border border-cream-200 p-4 space-y-1">
              <p className="font-en text-lg font-extrabold text-ink-900">
                {question.sentence.split('___').map((part, i, arr) => (
                  <React.Fragment key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span className="inline-block min-w-[70px] mx-1 px-2.5 py-0.5 rounded-lg bg-berry-100/80 text-berry-600 text-center">
                        {typeof currentAnswer === 'string' && currentAnswer.trim()
                          ? currentAnswer.trim()
                          : '___'}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>
              <p className="text-sm text-ink-500">{question.translation}</p>
            </div>
          )}

          {question.type === 'word-order' && (
            <div className="mt-3 rounded-2xl bg-berry-50/70 border border-berry-100 p-4">
              <span className="text-[11px] font-extrabold text-berry-600 block">우리말 뜻</span>
              <p className="text-base font-extrabold text-ink-900 mt-0.5">
                {question.koreanMeaning}
              </p>
            </div>
          )}
        </div>

        {/* Inputs */}
        {question.type === 'multiple-choice' && (
          <div className="grid grid-cols-1 gap-2.5">
            {question.options.map((opt, idx) => {
              const selected = currentAnswer === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: idx }))}
                  className={`tap-btn min-h-[54px] w-full text-left px-4 py-3 rounded-2xl border-2 font-bold text-base flex items-center gap-3 cursor-pointer ${
                    selected
                      ? 'bg-lavender-50 border-lavender-500 text-lavender-600'
                      : 'bg-white border-cream-200 text-ink-900 hover:border-lavender-300'
                  }`}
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
              value={typeof currentAnswer === 'string' ? currentAnswer : ''}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))
              }
              placeholder="정답을 영어로 입력해 보세요"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className="font-en w-full h-14 px-4 rounded-2xl bg-white border-2 border-cream-200 focus:border-lavender-500 focus:outline-none text-lg font-extrabold text-ink-900"
            />
            {question.wordBank && question.wordBank.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-ink-500">빠른 선택:</span>
                {question.wordBank.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [question.id]: chip }))
                    }
                    className={`tap-btn font-en px-3.5 py-1.5 rounded-xl border text-sm font-extrabold cursor-pointer ${
                      typeof currentAnswer === 'string' &&
                      currentAnswer.trim().toLowerCase() === chip.toLowerCase()
                        ? 'bg-lavender-500 border-lavender-500 text-white'
                        : 'bg-cream-50 border-cream-200 text-ink-700'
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
            selectedIndices={Array.isArray(currentAnswer) ? currentAnswer : []}
            onChangeSelected={(next) =>
              setAnswers((prev) => ({ ...prev, [question.id]: next }))
            }
          />
        )}
      </div>

      {/* Bottom Prev / Next / Submit */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="tap-btn h-13 px-5 rounded-2xl bg-white border border-cream-200 text-sm font-extrabold text-ink-700 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          이전
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => prev + 1)}
            className="tap-btn flex-1 h-13 rounded-2xl bg-ink-900 text-white text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>다음 문제</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            id="weekly-test-submit-btn"
            onClick={handleSubmitTest}
            className="tap-btn flex-1 h-13 rounded-2xl bg-gradient-to-r from-berry-500 to-lavender-500 text-white text-base font-extrabold shadow-md shadow-berry-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCheck className="w-5 h-5" />
            <span>시험 제출하고 채점하기 ({answeredCount}/{questions.length})</span>
          </button>
        )}
      </div>
    </div>
  );
};
