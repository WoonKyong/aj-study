export type QuizType = 'multiple-choice' | 'fill-blank' | 'word-order';

export interface BadgeInfo {
  id: string;
  name: string;
  icon: string;
  description?: string;
}

export interface GrammarExample {
  en: string;
  ko: string;
  highlight?: string;
}

export interface GrammarTableRow {
  subject: string;
  beVerb: string;
  example: string;
  meaning: string;
}

export interface CommonMistake {
  wrong: string;
  right: string;
  reason: string;
}

export interface GrammarConcept {
  title: string;
  summary: string;
  formula?: string;
  points: string[];
  table?: GrammarTableRow[];
  commonMistake?: CommonMistake;
  ajinTip?: string;
  examples: GrammarExample[];
}

export interface ComicPanelLine {
  panelNumber: 1 | 2;
  speaker: string;
  en: string;
  ko: string;
  grammarTag: string;
}

export interface WeekComic {
  title: string;
  subtitle: string;
  image: string;
  lines: ComicPanelLine[];
}

export interface VocabularyItem {
  id: string;
  word: string;
  pronunciation: string;
  partOfSpeech: string;
  meaning: string;
  exampleEn: string;
  exampleKo: string;
  tip?: string;
}

export interface BaseQuizQuestion {
  id: string;
  type: QuizType;
  prompt: string;
  subPrompt?: string;
  audioText?: string;
  hint: string;
  explanation: string;
}

export interface MultipleChoiceQuestion extends BaseQuizQuestion {
  type: 'multiple-choice';
  options: string[];
  answerIndex: number;
}

export interface FillBlankQuestion extends BaseQuizQuestion {
  type: 'fill-blank';
  sentence: string; // Uses "___" for the blank
  translation: string;
  acceptedAnswers: string[];
  wordBank?: string[];
}

export interface WordOrderQuestion extends BaseQuizQuestion {
  type: 'word-order';
  koreanMeaning: string;
  words: string[]; // Shuffled or base pool
  correctOrder: string[]; // Exact sequence of tokens
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | FillBlankQuestion
  | WordOrderQuestion;

export interface StepCurriculum {
  id: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  badge: BadgeInfo;
  grammar: GrammarConcept;
  vocabulary: VocabularyItem[];
  quizzes: QuizQuestion[];
}

export interface WeekCurriculum {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  themeColor?: 'berry' | 'lavender' | 'mint' | 'butter';
  comic?: WeekComic;
  trophyBadge: BadgeInfo;
  steps: StepCurriculum[];
  weeklyTestPool: QuizQuestion[];
}

export interface CurriculumData {
  version: string;
  weeks: WeekCurriculum[];
}

export interface CompletedStepRecord {
  stepId: string;
  weekId: string;
  completedAt: string;
  bestAccuracy: number; // 0-100
  attempts: number;
}

export interface WrongNoteEntry {
  questionId: string;
  weekId: string;
  stepId?: string;
  question: QuizQuestion;
  wrongCount: number;
  lastWrongAt: string;
  lastUserAnswer: string;
  resolved: boolean;
}

export interface WeeklyTestAttempt {
  id: string;
  weekId: string;
  takenAt: string;
  score: number; // 0-100
  correctCount: number;
  totalQuestions: number;
  elapsedSeconds: number;
  coinsEarned: number;
  earnedTrophy: boolean;
  wrongQuestionIds: string[];
}

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  category: 'stationery' | 'snack' | 'play' | 'shopping' | 'food';
}

export type CouponStatus = 'pending' | 'fulfilled';

export interface RedeemedCoupon {
  id: string;
  shopItemId: string;
  itemName: string;
  itemIcon: string;
  cost: number;
  redeemedAt: string;
  status: CouponStatus;
  fulfilledAt?: string;
}

export interface AppSettings {
  studentName: string;
  parentPin: string;
  ttsRate: 1.0 | 0.75;
}

export interface UserProgressState {
  schemaVersion: number;
  coins: number;
  totalCoinsEarned: number;
  streakCount: number;
  lastStudyDate: string | null; // YYYY-MM-DD in local time
  studyDates: string[]; // unique YYYY-MM-DD dates
  completedSteps: Record<string, CompletedStepRecord>;
  earnedBadges: BadgeInfo[];
  wrongNotes: Record<string, WrongNoteEntry>;
  weeklyTestHistory: WeeklyTestAttempt[];
  weeklyBestRewardTier: Record<string, number>; // weekId -> max coins already awarded for that week's test
  shopItems: ShopItem[];
  coupons: RedeemedCoupon[];
  settings: AppSettings;
}

export type ActiveTab = 'home' | 'wrong-notes' | 'shop' | 'coupons';

export type ActiveView =
  | { type: 'tab'; tab: ActiveTab }
  | { type: 'step-study'; weekId: string; stepId: string }
  | { type: 'weekly-test'; weekId: string }
  | { type: 'parent-mode' };
