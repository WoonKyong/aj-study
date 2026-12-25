import type { QuizQuestion, WeekCurriculum, WrongNoteEntry } from '../types';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates a 10-question Weekly Test by mixing unresolved/frequent wrong notes from this week
 * (up to 4 questions) with the week's dedicated weeklyTestPool (and step quizzes if needed).
 */
export function generateWeeklyTestQuestions(
  week: WeekCurriculum,
  wrongNotes: Record<string, WrongNoteEntry>,
  targetCount = 10
): QuizQuestion[] {
  const selected: QuizQuestion[] = [];
  const usedIds = new Set<string>();

  // 1. Prioritize wrong notes from this week (up to 4 questions, sorted by wrongCount desc)
  const weekWrongNotes = Object.values(wrongNotes)
    .filter((entry) => entry.weekId === week.id && !entry.resolved)
    .sort((a, b) => b.wrongCount - a.wrongCount)
    .slice(0, 4);

  for (const note of weekWrongNotes) {
    if (selected.length < targetCount && !usedIds.has(note.question.id)) {
      selected.push(note.question);
      usedIds.add(note.question.id);
    }
  }

  // 2. Fill remaining slots from the week's curated weeklyTestPool
  const shuffledPool = shuffleArray(week.weeklyTestPool);
  for (const q of shuffledPool) {
    if (selected.length >= targetCount) break;
    if (!usedIds.has(q.id)) {
      selected.push(q);
      usedIds.add(q.id);
    }
  }

  // 3. Fallback to step quizzes if pool was smaller than targetCount
  if (selected.length < targetCount) {
    const stepQuestions = shuffleArray(week.steps.flatMap((s) => s.quizzes));
    for (const q of stepQuestions) {
      if (selected.length >= targetCount) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  return shuffleArray(selected);
}

export function calculateWeeklyTestReward(score: number): {
  tierCoins: number;
  earnedTrophy: boolean;
  tierLabel: string;
} {
  if (score === 100) {
    return { tierCoins: 100, earnedTrophy: true, tierLabel: '완벽한 만점!' };
  }
  if (score >= 90) {
    return { tierCoins: 70, earnedTrophy: false, tierLabel: '정말 훌륭해요!' };
  }
  if (score >= 80) {
    return { tierCoins: 40, earnedTrophy: false, tierLabel: '잘했어요!' };
  }
  return {
    tierCoins: 10,
    earnedTrophy: false,
    tierLabel: '오답 복습 후 다시 도전해 봐요!',
  };
}

export function normalizeAnswer(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ');
}

export function checkQuizAnswer(
  question: QuizQuestion,
  userAnswer: string | number | string[]
): { isCorrect: boolean; displayUserAnswer: string; displayCorrectAnswer: string } {
  if (question.type === 'multiple-choice') {
    const idx = typeof userAnswer === 'number' ? userAnswer : -1;
    const isCorrect = idx === question.answerIndex;
    return {
      isCorrect,
      displayUserAnswer: idx >= 0 && question.options[idx] ? question.options[idx] : '(미선택)',
      displayCorrectAnswer: question.options[question.answerIndex],
    };
  }

  if (question.type === 'fill-blank') {
    const str = typeof userAnswer === 'string' ? userAnswer : '';
    const norm = normalizeAnswer(str);
    const isCorrect = question.acceptedAnswers.some((ans) => normalizeAnswer(ans) === norm);
    return {
      isCorrect,
      displayUserAnswer: str.trim() || '(미입력)',
      displayCorrectAnswer: question.acceptedAnswers[0],
    };
  }

  // word-order
  const tokens = Array.isArray(userAnswer) ? userAnswer : [];
  const joinedUser = normalizeAnswer(tokens.join(' '));
  const joinedCorrect = normalizeAnswer(question.correctOrder.join(' '));
  return {
    isCorrect: joinedUser === joinedCorrect,
    displayUserAnswer: tokens.length > 0 ? tokens.join(' ') : '(미완성)',
    displayCorrectAnswer: question.correctOrder.join(' '),
  };
}
