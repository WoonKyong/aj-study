import React, { useState } from 'react';
import { BookOpenCheck, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { WrongNoteEntry } from '../../types';
import { fireSmallCelebration } from '../../utils/confetti';
import { checkQuizAnswer } from '../../utils/testGenerator';
import { TtsButton } from '../common/TtsButton';
import { WordOrderQuiz } from '../study/WordOrderQuiz';

export const WrongNotesView: React.FC = () => {
  const { state, markWrongNoteResolved } = useApp();
  const [filter, setFilter] = useState<'unresolved' | 'all'>('unresolved');
  const [practicingId, setPracticingId] = useState<string | null>(null);

  // Practice local state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [blankText, setBlankText] = useState('');
  const [wordOrderIndices, setWordOrderIndices] = useState<number[]>([]);
  const [practiceMessage, setPracticeMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const allNotes = Object.values(state.wrongNotes).sort(
    (a, b) => new Date(b.lastWrongAt).getTime() - new Date(a.lastWrongAt).getTime()
  );
  const displayedNotes =
    filter === 'unresolved' ? allNotes.filter((n) => !n.resolved) : allNotes;

  const startPractice = (entry: WrongNoteEntry) => {
    setPracticingId(entry.questionId);
    setSelectedOption(null);
    setBlankText('');
    setWordOrderIndices([]);
    setPracticeMessage(null);
  };

  const handleCheckPractice = (entry: WrongNoteEntry) => {
    const q = entry.question;
    let ans: string | number | string[];
    if (q.type === 'multiple-choice') ans = selectedOption ?? -1;
    else if (q.type === 'fill-blank') ans = blankText;
    else ans = wordOrderIndices.map((i) => q.words[i]);

    const res = checkQuizAnswer(q, ans);
    if (res.isCorrect) {
      fireSmallCelebration();
      markWrongNoteResolved(entry.questionId);
      setPracticeMessage({ ok: true, text: '정답이에요! 오답 복습을 완벽하게 완료했어요 🎉' });
      window.setTimeout(() => {
        setPracticingId(null);
        setPracticeMessage(null);
      }, 1200);
    } else {
      setPracticeMessage({
        ok: false,
        text: `아쉬워요! 힌트: ${q.hint} (정답: ${res.displayCorrectAnswer})`,
      });
    }
  };

  return (
    <section aria-label="오답 노트" className="space-y-4">
      <div className="soft-card-tinted rounded-3xl p-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-ink-900 flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-berry-500" />
            <span>나만의 오답 노트</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            틀린 문제를 다시 맞히면 완벽 복습 완료! 주간 시험에도 도움이 돼요.
          </p>
        </div>

        <div className="flex items-center rounded-full bg-white p-1 border border-cream-200 shrink-0">
          <button
            type="button"
            onClick={() => setFilter('unresolved')}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
              filter === 'unresolved' ? 'bg-berry-500 text-white' : 'text-ink-500'
            }`}
          >
            복습 필요
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
              filter === 'all' ? 'bg-lavender-500 text-white' : 'text-ink-500'
            }`}
          >
            전체 ({allNotes.length})
          </button>
        </div>
      </div>

      {displayedNotes.length === 0 ? (
        <div className="soft-card rounded-3xl p-8 text-center space-y-3">
          <img
            src="/images/ajin-cheer.jpg"
            alt="응원하는 아진이"
            className="w-24 h-24 mx-auto rounded-3xl object-cover border-2 border-berry-100 shadow-xs"
          />
          <h2 className="text-base font-extrabold text-ink-900">
            {filter === 'unresolved'
              ? '복습할 오답이 없어요! 정말 대단해!'
              : '아직 저장된 오답이 없어요.'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            스텝 퀴즈나 주간 시험에서 틀린 문제가 생기면 이곳에 자동으로 모여요.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedNotes.map((entry) => {
            const q = entry.question;
            const isPracticing = practicingId === entry.questionId;

            return (
              <article
                key={entry.questionId}
                className="soft-card rounded-3xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        entry.resolved
                          ? 'bg-mint-50 text-mint-600'
                          : 'bg-berry-50 text-berry-600'
                      }`}
                    >
                      {entry.resolved ? '복습 완료' : `오답 ${entry.wrongCount}회`}
                    </span>
                    <span className="text-xs font-semibold text-ink-500">
                      {q.type === 'multiple-choice'
                        ? '객관식'
                        : q.type === 'fill-blank'
                          ? '빈칸 채우기'
                          : '문장 배열'}
                    </span>
                  </div>

                  {!isPracticing && (
                    <button
                      type="button"
                      onClick={() => startPractice(entry)}
                      className="tap-btn inline-flex items-center gap-1 text-xs font-extrabold text-lavender-600 bg-lavender-50 hover:bg-lavender-100 px-3 py-1.5 rounded-full cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      다시 풀기
                    </button>
                  )}
                </div>

                <p className="text-sm font-bold text-ink-900">{q.prompt}</p>

                {q.type === 'multiple-choice' && q.subPrompt && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl bg-cream-50 px-3.5 py-2.5">
                    <span className="font-en text-base font-extrabold text-ink-900">
                      {q.subPrompt}
                    </span>
                    {q.audioText && <TtsButton text={q.audioText} size="sm" />}
                  </div>
                )}

                {q.type === 'fill-blank' && (
                  <div className="rounded-2xl bg-cream-50 px-3.5 py-2.5">
                    <p className="font-en text-base font-extrabold text-ink-900">{q.sentence}</p>
                    <p className="text-xs text-ink-500 mt-0.5">{q.translation}</p>
                  </div>
                )}

                {q.type === 'word-order' && (
                  <div className="rounded-2xl bg-cream-50 px-3.5 py-2.5">
                    <p className="text-sm font-bold text-ink-900">{q.koreanMeaning}</p>
                  </div>
                )}

                {!isPracticing ? (
                  <div className="text-xs text-ink-500 space-y-1 pt-1 border-t border-cream-200/80">
                    <p>
                      <span className="font-bold text-ink-700">내 이전 답:</span>{' '}
                      <span className="text-berry-600 font-semibold">{entry.lastUserAnswer}</span>
                    </p>
                    <p>
                      <span className="font-bold text-ink-700">해설:</span> {q.explanation}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-cream-200 animate-pop">
                    {q.type === 'multiple-choice' && (
                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedOption(idx)}
                            className={`tap-btn text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                              selectedOption === idx
                                ? 'bg-lavender-50 border-lavender-500 text-lavender-600'
                                : 'bg-white border-cream-200 text-ink-900'
                            }`}
                          >
                            {idx + 1}. <span className="font-en">{opt}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {q.type === 'fill-blank' && (
                      <input
                        type="text"
                        value={blankText}
                        onChange={(e) => setBlankText(e.target.value)}
                        placeholder="정답을 입력하세요"
                        className="font-en w-full h-12 px-4 rounded-xl border-2 border-cream-200 focus:border-lavender-500 focus:outline-none text-base font-extrabold"
                      />
                    )}

                    {q.type === 'word-order' && (
                      <WordOrderQuiz
                        words={q.words}
                        selectedIndices={wordOrderIndices}
                        onChangeSelected={setWordOrderIndices}
                      />
                    )}

                    {practiceMessage && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 ${
                          practiceMessage.ok
                            ? 'bg-mint-50 text-mint-600'
                            : 'bg-berry-50 text-berry-600'
                        }`}
                      >
                        {practiceMessage.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        <span>{practiceMessage.text}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPracticingId(null)}
                        className="h-11 px-4 rounded-xl bg-cream-100 text-xs font-bold text-ink-500 cursor-pointer"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCheckPractice(entry)}
                        className="tap-btn flex-1 h-11 rounded-xl bg-lavender-500 text-white text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        정답 확인
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
