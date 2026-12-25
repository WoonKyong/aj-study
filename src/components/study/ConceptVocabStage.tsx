import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { StepCurriculum } from '../../types';
import { TtsButton, TtsRateToggle } from '../common/TtsButton';

interface ConceptVocabStageProps {
  step: StepCurriculum;
  onFinishStage: () => void;
}

export const ConceptVocabStage: React.FC<ConceptVocabStageProps> = ({
  step,
  onFinishStage,
}) => {
  // Card 0 = Grammar Concept, Cards 1..N = Vocabulary items
  const totalCards = 1 + step.vocabulary.length;
  const [cardIndex, setCardIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(true);

  const isGrammarCard = cardIndex === 0;
  const currentVocab = isGrammarCard ? null : step.vocabulary[cardIndex - 1];

  const handleNext = () => {
    if (cardIndex < totalCards - 1) {
      setCardIndex((prev) => prev + 1);
      setShowMeaning(true);
    } else {
      onFinishStage();
    }
  };

  const handlePrev = () => {
    if (cardIndex > 0) {
      setCardIndex((prev) => prev - 1);
      setShowMeaning(true);
    }
  };

  return (
    <div className="space-y-4 animate-pop">
      {/* Stage header & TTS speed toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-berry-600 bg-berry-50 border border-berry-100 px-3 py-1.5 rounded-full">
          <BookOpen className="w-3.5 h-3.5" />
          <span>
            {isGrammarCard
              ? '1단계 · 오늘의 문법 핵심'
              : `1단계 · 필수 단어 카드 (${cardIndex}/${step.vocabulary.length})`}
          </span>
        </div>
        <TtsRateToggle />
      </div>

      {/* Quick-Jump Pill Tabs (Grammar + Word 1..4) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => {
            setCardIndex(0);
            setShowMeaning(true);
          }}
          className={`tap-btn px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer transition-all ${
            cardIndex === 0
              ? 'bg-berry-500 text-white shadow-xs'
              : 'bg-white border border-cream-200 text-ink-700 hover:border-berry-200'
          }`}
        >
          문법 정리
        </button>
        {step.vocabulary.map((v, idx) => {
          const targetIdx = idx + 1;
          const active = cardIndex === targetIdx;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                setCardIndex(targetIdx);
                setShowMeaning(true);
              }}
              className={`tap-btn font-en px-3.5 py-2 rounded-xl text-xs font-extrabold shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-lavender-500 text-white shadow-xs'
                  : 'bg-white border border-cream-200 text-ink-700 hover:border-lavender-200'
              }`}
            >
              {idx + 1}. {v.word}
            </button>
          );
        })}
      </div>

      {/* Grammar Card */}
      {isGrammarCard && (
        <article className="soft-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-lavender-600 bg-lavender-50 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              핵심 문법 쏙쏙
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 mt-2">
              {step.grammar.title}
            </h2>
            <p className="text-sm text-ink-700 mt-2 leading-relaxed">
              {step.grammar.summary}
            </p>
          </div>

          {/* 1-Line Formula Box */}
          {step.grammar.formula && (
            <div className="rounded-2xl bg-gradient-to-r from-berry-50 via-lavender-50 to-mint-50 border border-berry-200/70 p-4 text-center">
              <span className="text-[11px] font-extrabold text-berry-600 block mb-1">
                한눈에 보는 공식
              </span>
              <p className="font-en text-sm sm:text-base font-black text-ink-900 leading-relaxed">
                {step.grammar.formula}
              </p>
            </div>
          )}

          {/* Key Bullet Points */}
          <div className="rounded-2xl bg-lavender-50/65 border border-lavender-100 p-4 space-y-2.5">
            <h3 className="text-xs font-extrabold text-lavender-600 uppercase tracking-wide">
              꼭 기억할 포인트
            </h3>
            <ul className="space-y-2">
              {step.grammar.points.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-sm text-ink-900 leading-relaxed"
                >
                  <span className="w-5 h-5 rounded-full bg-lavender-500 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reference Table */}
          {step.grammar.table && step.grammar.table.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-cream-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-cream-100 text-ink-700 font-bold">
                  <tr>
                    <th className="px-3 py-2.5">구분 / 주어</th>
                    <th className="px-3 py-2.5">핵심 모양</th>
                    <th className="px-3 py-2.5">예문</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200 bg-white">
                  {step.grammar.table.map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2.5 font-semibold text-ink-900">{row.subject}</td>
                      <td className="px-3 py-2.5 font-en font-extrabold text-berry-600">
                        {row.beVerb}
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="font-en font-bold text-ink-900 block">
                          {row.example}
                        </span>
                        <span className="text-xs text-ink-500">{row.meaning}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Common Mistake Trap Card (Wrong vs Right) */}
          {step.grammar.commonMistake && (
            <div className="rounded-2xl bg-butter-50/80 border border-butter-400/40 p-4 space-y-2.5">
              <h3 className="text-xs font-extrabold text-butter-500 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>중1 시험 단골 함정! 헷갈리지 마세요</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-xl bg-white/90 border border-red-200 px-3 py-2.5 flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span className="font-en text-xs sm:text-sm font-bold text-ink-700 line-through decoration-red-400">
                    {step.grammar.commonMistake.wrong}
                  </span>
                </div>
                <div className="rounded-xl bg-white/90 border border-mint-500/40 px-3 py-2.5 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-mint-500 shrink-0 mt-0.5" />
                  <span className="font-en text-xs sm:text-sm font-extrabold text-mint-600">
                    {step.grammar.commonMistake.right}
                  </span>
                </div>
              </div>
              <p className="text-xs text-ink-700 font-medium leading-relaxed">
                {step.grammar.commonMistake.reason}
              </p>
            </div>
          )}

          {/* Illustrated Ajin's Friendly Study Tip */}
          {step.grammar.ajinTip && (
            <div className="rounded-2xl bg-berry-50/70 border border-berry-200/70 p-3.5 flex items-center gap-3">
              <img
                src="/images/ajin-cheer.jpg"
                alt="아진이의 꿀팁"
                className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-xs shrink-0"
              />
              <div>
                <span className="text-[11px] font-extrabold text-berry-600 block">
                  아진이의 한마디 암기 꿀팁 💡
                </span>
                <p className="text-xs sm:text-sm font-bold text-ink-900 mt-0.5 leading-relaxed">
                  {step.grammar.ajinTip}
                </p>
              </div>
            </div>
          )}

          {/* Grammar Examples with TTS */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold text-ink-500">
              원어민 발음으로 소리 내어 따라 읽어보세요
            </h3>
            {step.grammar.examples.map((ex, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl bg-cream-50 border border-cream-200 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-en text-base font-extrabold text-ink-900">{ex.en}</p>
                  <p className="text-xs text-ink-500 mt-0.5">{ex.ko}</p>
                </div>
                <TtsButton text={ex.en} size="sm" label="듣기" className="shrink-0" />
              </div>
            ))}
          </div>
        </article>
      )}

      {/* Vocabulary Card */}
      {currentVocab && (
        <article
          key={currentVocab.id}
          className="soft-card-tinted rounded-3xl p-6 space-y-5 animate-pop"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-berry-600 bg-berry-100/80 px-3 py-1 rounded-full">
              {currentVocab.partOfSpeech}
            </span>
            <button
              type="button"
              onClick={() => setShowMeaning((prev) => !prev)}
              className="text-xs font-bold text-ink-500 hover:text-berry-600 underline underline-offset-4 cursor-pointer"
            >
              {showMeaning ? '뜻 가리고 테스트' : '뜻 다시 보기'}
            </button>
          </div>

          <div className="text-center py-3">
            <div className="inline-flex items-center gap-3 flex-wrap justify-center">
              <h2 className="font-en text-4xl sm:text-5xl font-black text-ink-900 tracking-tight">
                {currentVocab.word}
              </h2>
              <TtsButton text={currentVocab.word} size="lg" label="발음 듣기" />
            </div>
            <p className="font-en text-sm font-semibold text-ink-500 mt-2">
              {currentVocab.pronunciation}
            </p>

            <div className="mt-5 min-h-[56px] flex items-center justify-center">
              {showMeaning ? (
                <div className="inline-block rounded-2xl bg-white border border-berry-200/80 px-6 py-2.5 shadow-2xs">
                  <span className="text-xl sm:text-2xl font-extrabold text-berry-600">
                    {currentVocab.meaning}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowMeaning(true)}
                  className="tap-btn rounded-2xl bg-berry-50 border border-dashed border-berry-300 px-6 py-2.5 text-sm font-bold text-berry-600 cursor-pointer"
                >
                  눌러서 뜻 확인하기
                </button>
              )}
            </div>
          </div>

          {/* Example Sentence */}
          <div className="rounded-2xl bg-white border border-cream-200 p-4 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold text-lavender-600 uppercase">
                  Example
                </span>
                <p className="font-en text-base sm:text-lg font-extrabold text-ink-900 mt-0.5 leading-snug">
                  {currentVocab.exampleEn}
                </p>
                <p className="text-sm text-ink-500 mt-1">{currentVocab.exampleKo}</p>
              </div>
              <TtsButton
                text={currentVocab.exampleEn}
                size="sm"
                label="예문"
                className="shrink-0 mt-1"
              />
            </div>
          </div>

          {/* Study Tip */}
          {currentVocab.tip && (
            <div className="flex items-center gap-3 rounded-2xl bg-butter-50 border border-butter-100 px-4 py-3">
              <Lightbulb className="w-5 h-5 text-butter-500 shrink-0" />
              <p className="text-xs sm:text-sm font-semibold text-ink-700 leading-relaxed">
                {currentVocab.tip}
              </p>
            </div>
          )}
        </article>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={handlePrev}
          disabled={cardIndex === 0}
          className="tap-btn h-13 px-5 rounded-2xl bg-white border border-cream-200 text-sm font-extrabold text-ink-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          이전
        </button>

        <button
          type="button"
          id="concept-next-btn"
          onClick={handleNext}
          className="tap-btn flex-1 h-13 px-6 rounded-2xl bg-gradient-to-r from-berry-500 to-lavender-500 text-white text-base font-extrabold shadow-md shadow-berry-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>
            {cardIndex < totalCards - 1
              ? isGrammarCard
                ? '단어 카드 시작하기'
                : '다음 단어 카드'
              : `확인 퀴즈 시작 (${step.quizzes.length}문제)`}
          </span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
