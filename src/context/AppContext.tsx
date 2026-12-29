import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { Unsubscribe } from 'firebase/firestore';
import { getWeekById } from '../data/curriculum';
import {
  auth,
  isEmbeddedPreview,
  signInWithGooglePopup,
  signOutAccount,
} from '../services/firebase';
import {
  createInitialState,
  isParentAdminEmail,
  storageService,
  type StudentProfileRecord,
} from '../services/storageService';
import type {
  BadgeInfo,
  QuizQuestion,
  ShopItem,
  UserProgressState,
  WeeklyTestAttempt,
} from '../types';
import { computeUpdatedStreak } from '../utils/streak';
import { calculateWeeklyTestReward } from '../utils/testGenerator';

interface StepCompletionResult {
  isFirstCompletion: boolean;
  coinsAwarded: number;
  badgeAwarded: BadgeInfo | null;
}

interface WeeklyTestSubmissionResult {
  attempt: WeeklyTestAttempt;
  coinsAwarded: number;
  earnedNewTrophy: boolean;
  tierLabel: string;
}

interface AppContextValue {
  state: UserProgressState;
  /** Live student state displayed and managed inside Parent Mode (auto-linked for parent admin account) */
  parentState: UserProgressState;
  isParentAdmin: boolean;
  managedProfiles: StudentProfileRecord[];
  selectedStudentProfileId: string | null;
  selectStudentProfile: (profileId: string) => void;
  user: User | null;
  isLoaded: boolean;
  syncStatus: 'idle' | 'saving' | 'saved' | 'error';
  authNotice: string | null;
  needsExternalBrowser: boolean;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  dismissAuthNotice: () => void;
  isStepUnlocked: (weekId: string, stepIndex: number) => boolean;
  isWeeklyTestUnlocked: (weekId: string) => boolean;
  completeStep: (
    weekId: string,
    stepId: string,
    badge: BadgeInfo,
    accuracy: number
  ) => StepCompletionResult;
  recordWrongAnswer: (
    weekId: string,
    question: QuizQuestion,
    userAnswer: string,
    stepId?: string
  ) => void;
  markWrongNoteResolved: (questionId: string) => void;
  submitWeeklyTest: (params: {
    weekId: string;
    score: number;
    correctCount: number;
    totalQuestions: number;
    elapsedSeconds: number;
    wrongEntries: { question: QuizQuestion; userAnswer: string }[];
  }) => WeeklyTestSubmissionResult;
  redeemShopItem: (itemId: string) => { ok: boolean; error?: string };
  fulfillCoupon: (couponId: string) => void;
  addShopItem: (item: Omit<ShopItem, 'id'>) => void;
  updateShopItem: (item: ShopItem) => void;
  deleteShopItem: (itemId: string) => void;
  setTtsRate: (rate: 1.0 | 0.75) => void;
  updateStudentName: (name: string) => void;
  updateParentPin: (newPin: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<UserProgressState>(() => createInitialState());
  const [user, setUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [needsExternalBrowser, setNeedsExternalBrowser] = useState<boolean>(() =>
    isEmbeddedPreview()
  );

  // Parent admin multi-profile tracking (only active when signed in as verified parent admin)
  const [managedProfiles, setManagedProfiles] = useState<StudentProfileRecord[]>([]);
  const [selectedStudentProfileId, setSelectedStudentProfileId] = useState<string | null>(null);

  const isParentAdmin = isParentAdminEmail(user?.email);

  const activeParentRecord = useMemo(() => {
    if (!isParentAdmin || managedProfiles.length === 0) return null;
    if (selectedStudentProfileId) {
      const exact = managedProfiles.find((p) => p.profileId === selectedStudentProfileId);
      if (exact) return exact;
    }
    return managedProfiles[0];
  }, [isParentAdmin, managedProfiles, selectedStudentProfileId]);

  const parentState = activeParentRecord ? activeParentRecord.state : state;

  const stateRef = useRef<UserProgressState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const parentStateRef = useRef<UserProgressState>(parentState);
  useEffect(() => {
    parentStateRef.current = parentState;
  }, [parentState]);

  const activeParentIdRef = useRef<string | null>(activeParentRecord?.profileId ?? null);
  useEffect(() => {
    activeParentIdRef.current = activeParentRecord?.profileId ?? null;
  }, [activeParentRecord]);

  const hasUnsavedSessionChangesRef = useRef(false);

  const saveToCloud = useCallback(async (uid: string, nextState: UserProgressState) => {
    setSyncStatus('saving');
    try {
      await storageService.saveProfile(uid, nextState);
      hasUnsavedSessionChangesRef.current = false;
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
      setAuthNotice('학습 기록 저장 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.');
    }
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthNotice(null);
    const result = await signInWithGooglePopup();
    if (result.user) {
      setNeedsExternalBrowser(false);
      if (hasUnsavedSessionChangesRef.current && !isParentAdminEmail(result.user.email)) {
        await saveToCloud(result.user.uid, stateRef.current);
      }
      return result.user;
    }
    if (result.needsExternalBrowser) {
      setNeedsExternalBrowser(true);
      setAuthNotice('팝업이 차단되었거나 미리보기 창에서는 새 브라우저 탭에서 로그인해 주세요.');
    } else if (result.errorCode) {
      setAuthNotice('Google 로그인이 취소되었어요. 로그인하면 학습 기록이 모든 기기에 자동 저장돼요.');
    }
    return null;
  }, [saveToCloud]);

  const signOut = useCallback(async () => {
    await signOutAccount();
    hasUnsavedSessionChangesRef.current = false;
    setManagedProfiles([]);
    setSelectedStudentProfileId(null);
    setState(createInitialState());
    setSyncStatus('idle');
  }, []);

  const dismissAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  // Auth listener + owner-scoped / parent-admin Firestore subscription
  useEffect(() => {
    let unsubProfile: Unsubscribe | null = null;
    let unsubAllProfiles: Unsubscribe | null = null;

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubProfile?.();
      unsubProfile = null;
      unsubAllProfiles?.();
      unsubAllProfiles = null;
      setUser(currentUser);

      if (!currentUser) {
        setManagedProfiles([]);
        setSelectedStudentProfileId(null);
        setIsLoaded(true);
        return;
      }

      const adminMode = isParentAdminEmail(currentUser.email);

      unsubProfile = storageService.subscribeProfile(
        currentUser.uid,
        (remoteState) => {
          if (remoteState) {
            if (!hasUnsavedSessionChangesRef.current) {
              setState(remoteState);
              stateRef.current = remoteState;
            }
          } else if (!adminMode) {
            // First-time student: persist initial/session state to create their profile doc
            void saveToCloud(currentUser.uid, stateRef.current);
          }
          setIsLoaded(true);
        },
        () => {
          setSyncStatus('error');
          setIsLoaded(true);
        }
      );

      if (adminMode) {
        unsubAllProfiles = storageService.subscribeAllProfiles(
          (profiles) => {
            setManagedProfiles(profiles);
            setSelectedStudentProfileId((prev) => {
              if (prev && profiles.some((p) => p.profileId === prev)) {
                return prev;
              }
              // Auto-pick the student profile with the most real study progress
              return profiles[0]?.profileId ?? null;
            });
          },
          () => {
            // Ignore secondary list error if rules aren't propagated yet
          }
        );
      } else {
        setManagedProfiles([]);
        setSelectedStudentProfileId(null);
      }
    });

    return () => {
      unsubProfile?.();
      unsubAllProfiles?.();
      unsubAuth();
    };
  }, [saveToCloud]);

  const commitState = useCallback(
    (updater: (prev: UserProgressState) => UserProgressState, promptSignIn = false) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      hasUnsavedSessionChangesRef.current = true;

      const currentUser = auth.currentUser;
      if (currentUser) {
        void saveToCloud(currentUser.uid, next);
      } else if (promptSignIn) {
        void signIn().then((signedInUser) => {
          if (signedInUser) {
            void saveToCloud(signedInUser.uid, stateRef.current);
          }
        });
      }
    },
    [saveToCloud, signIn]
  );

  /**
   * Commit a Parent Mode management mutation (coupon fulfillment, shop CRUD, settings, backup restore).
   * When signed in as the verified parent admin viewing Ajin's profile, saves directly to Ajin's
   * Firestore document so changes sync to Ajin's device in real time!
   */
  const commitParentManagedState = useCallback(
    (updater: (prev: UserProgressState) => UserProgressState) => {
      const targetProfileId = activeParentIdRef.current;
      const currentUser = auth.currentUser;

      if (currentUser && isParentAdminEmail(currentUser.email) && targetProfileId) {
        const next = updater(parentStateRef.current);
        parentStateRef.current = next;
        setManagedProfiles((prev) =>
          prev.map((rec) =>
            rec.profileId === targetProfileId
              ? { ...rec, state: next, updatedAt: new Date().toISOString() }
              : rec
          )
        );
        if (targetProfileId === currentUser.uid) {
          stateRef.current = next;
          setState(next);
        }
        void saveToCloud(targetProfileId, next);
        return;
      }

      commitState(updater, true);
    },
    [commitState, saveToCloud]
  );

  const isStepUnlocked = useCallback(
    (weekId: string, stepIndex: number): boolean => {
      if (stepIndex === 0) return true;
      const week = getWeekById(weekId);
      if (!week) return false;
      const prevStep = week.steps[stepIndex - 1];
      if (!prevStep) return false;
      return Boolean(state.completedSteps[prevStep.id]);
    },
    [state.completedSteps]
  );

  const isWeeklyTestUnlocked = useCallback(
    (weekId: string): boolean => {
      const week = getWeekById(weekId);
      if (!week || week.steps.length === 0) return false;
      return week.steps.every((s) => Boolean(state.completedSteps[s.id]));
    },
    [state.completedSteps]
  );

  const completeStep = useCallback(
    (
      weekId: string,
      stepId: string,
      badge: BadgeInfo,
      accuracy: number
    ): StepCompletionResult => {
      const prevSnapshot = stateRef.current;
      const alreadyCompleted = Boolean(prevSnapshot.completedSteps[stepId]);
      const coinsAwarded = alreadyCompleted ? 0 : 10;
      const hasBadge = prevSnapshot.earnedBadges.some((b) => b.id === badge.id);
      const badgeAwarded = hasBadge ? null : badge;

      commitState((prev) => {
        const existing = prev.completedSteps[stepId];
        const firstTime = !existing;
        const awarded = firstTime ? 10 : 0;
        const streakInfo = computeUpdatedStreak(
          prev.streakCount,
          prev.lastStudyDate,
          prev.studyDates
        );

        const nextBadges = prev.earnedBadges.some((b) => b.id === badge.id)
          ? prev.earnedBadges
          : [...prev.earnedBadges, badge];

        return {
          ...prev,
          coins: prev.coins + awarded,
          totalCoinsEarned: prev.totalCoinsEarned + awarded,
          streakCount: streakInfo.streakCount,
          lastStudyDate: streakInfo.lastStudyDate,
          studyDates: streakInfo.studyDates,
          earnedBadges: nextBadges,
          completedSteps: {
            ...prev.completedSteps,
            [stepId]: {
              stepId,
              weekId,
              completedAt: existing?.completedAt ?? new Date().toISOString(),
              bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
              attempts: (existing?.attempts ?? 0) + 1,
            },
          },
        };
      }, true);

      return {
        isFirstCompletion: !alreadyCompleted,
        coinsAwarded,
        badgeAwarded,
      };
    },
    [commitState]
  );

  const recordWrongAnswer = useCallback(
    (weekId: string, question: QuizQuestion, userAnswer: string, stepId?: string) => {
      commitState((prev) => {
        const existing = prev.wrongNotes[question.id];
        return {
          ...prev,
          wrongNotes: {
            ...prev.wrongNotes,
            [question.id]: {
              questionId: question.id,
              weekId,
              stepId: stepId ?? existing?.stepId,
              question,
              wrongCount: (existing?.wrongCount ?? 0) + 1,
              lastWrongAt: new Date().toISOString(),
              lastUserAnswer: userAnswer,
              resolved: false,
            },
          },
        };
      }, false);
    },
    [commitState]
  );

  const markWrongNoteResolved = useCallback(
    (questionId: string) => {
      commitState((prev) => {
        const entry = prev.wrongNotes[questionId];
        if (!entry) return prev;
        return {
          ...prev,
          wrongNotes: {
            ...prev.wrongNotes,
            [questionId]: {
              ...entry,
              resolved: true,
            },
          },
        };
      }, true);
    },
    [commitState]
  );

  const submitWeeklyTest = useCallback(
    (params: {
      weekId: string;
      score: number;
      correctCount: number;
      totalQuestions: number;
      elapsedSeconds: number;
      wrongEntries: { question: QuizQuestion; userAnswer: string }[];
    }): WeeklyTestSubmissionResult => {
      const { weekId, score, correctCount, totalQuestions, elapsedSeconds, wrongEntries } = params;
      const prevSnapshot = stateRef.current;
      const { tierCoins, earnedTrophy, tierLabel } = calculateWeeklyTestReward(score);
      const prevMaxTier = prevSnapshot.weeklyBestRewardTier[weekId] ?? 0;
      const coinsAwarded = Math.max(0, tierCoins - prevMaxTier);
      const week = getWeekById(weekId);
      const trophyBadge = week?.trophyBadge;
      const alreadyHasTrophy = trophyBadge
        ? prevSnapshot.earnedBadges.some((b) => b.id === trophyBadge.id)
        : true;
      const earnedNewTrophy = Boolean(earnedTrophy && trophyBadge && !alreadyHasTrophy);

      const attempt: WeeklyTestAttempt = {
        id: `test-${Date.now()}`,
        weekId,
        takenAt: new Date().toISOString(),
        score,
        correctCount,
        totalQuestions,
        elapsedSeconds,
        coinsEarned: coinsAwarded,
        earnedTrophy,
        wrongQuestionIds: wrongEntries.map((w) => w.question.id),
      };

      commitState((prev) => {
        const streakInfo = computeUpdatedStreak(
          prev.streakCount,
          prev.lastStudyDate,
          prev.studyDates
        );

        const nextWrongNotes = { ...prev.wrongNotes };
        for (const item of wrongEntries) {
          const existing = nextWrongNotes[item.question.id];
          nextWrongNotes[item.question.id] = {
            questionId: item.question.id,
            weekId,
            stepId: existing?.stepId,
            question: item.question,
            wrongCount: (existing?.wrongCount ?? 0) + 1,
            lastWrongAt: new Date().toISOString(),
            lastUserAnswer: item.userAnswer,
            resolved: false,
          };
        }

        const nextBadges =
          earnedTrophy && trophyBadge && !prev.earnedBadges.some((b) => b.id === trophyBadge.id)
            ? [...prev.earnedBadges, trophyBadge]
            : prev.earnedBadges;

        const prevTier = prev.weeklyBestRewardTier[weekId] ?? 0;
        const deltaCoins = Math.max(0, tierCoins - prevTier);

        return {
          ...prev,
          coins: prev.coins + deltaCoins,
          totalCoinsEarned: prev.totalCoinsEarned + deltaCoins,
          streakCount: streakInfo.streakCount,
          lastStudyDate: streakInfo.lastStudyDate,
          studyDates: streakInfo.studyDates,
          earnedBadges: nextBadges,
          wrongNotes: nextWrongNotes,
          weeklyBestRewardTier: {
            ...prev.weeklyBestRewardTier,
            [weekId]: Math.max(prevTier, tierCoins),
          },
          weeklyTestHistory: [attempt, ...prev.weeklyTestHistory],
        };
      }, true);

      return {
        attempt,
        coinsAwarded,
        earnedNewTrophy,
        tierLabel,
      };
    },
    [commitState]
  );

  const redeemShopItem = useCallback(
    (itemId: string): { ok: boolean; error?: string } => {
      const current = stateRef.current;
      const item = current.shopItems.find((i) => i.id === itemId);
      if (!item) return { ok: false, error: '상품을 찾을 수 없어요.' };
      if (current.coins < item.cost) {
        return { ok: false, error: `${item.cost - current.coins}코인이 더 필요해요!` };
      }

      commitState((prev) => {
        const target = prev.shopItems.find((i) => i.id === itemId);
        if (!target || prev.coins < target.cost) return prev;
        return {
          ...prev,
          coins: prev.coins - target.cost,
          coupons: [
            {
              id: `coupon-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              shopItemId: target.id,
              itemName: target.name,
              itemIcon: target.icon,
              cost: target.cost,
              redeemedAt: new Date().toISOString(),
              status: 'pending',
            },
            ...prev.coupons,
          ],
        };
      }, true);

      return { ok: true };
    },
    [commitState]
  );

  const fulfillCoupon = useCallback(
    (couponId: string) => {
      commitParentManagedState((prev) => ({
        ...prev,
        coupons: prev.coupons.map((c) =>
          c.id === couponId
            ? { ...c, status: 'fulfilled', fulfilledAt: new Date().toISOString() }
            : c
        ),
      }));
    },
    [commitParentManagedState]
  );

  const addShopItem = useCallback(
    (item: Omit<ShopItem, 'id'>) => {
      commitParentManagedState((prev) => ({
        ...prev,
        shopItems: [
          ...prev.shopItems,
          {
            ...item,
            id: `shop-${Date.now()}`,
          },
        ],
      }));
    },
    [commitParentManagedState]
  );

  const updateShopItem = useCallback(
    (item: ShopItem) => {
      commitParentManagedState((prev) => ({
        ...prev,
        shopItems: prev.shopItems.map((existing) => (existing.id === item.id ? item : existing)),
      }));
    },
    [commitParentManagedState]
  );

  const deleteShopItem = useCallback(
    (itemId: string) => {
      commitParentManagedState((prev) => ({
        ...prev,
        shopItems: prev.shopItems.filter((item) => item.id !== itemId),
      }));
    },
    [commitParentManagedState]
  );

  const setTtsRate = useCallback(
    (rate: 1.0 | 0.75) => {
      commitState(
        (prev) => ({
          ...prev,
          settings: {
            ...prev.settings,
            ttsRate: rate,
          },
        }),
        false
      );
    },
    [commitState]
  );

  const updateStudentName = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      commitParentManagedState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          studentName: trimmed.slice(0, 20),
        },
      }));
    },
    [commitParentManagedState]
  );

  const updateParentPin = useCallback(
    (newPin: string) => {
      if (!/^\d{4}$/.test(newPin)) return;
      commitParentManagedState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          parentPin: newPin,
        },
      }));
    },
    [commitParentManagedState]
  );

  const exportBackupJson = useCallback(() => {
    return storageService.exportToJson(parentStateRef.current);
  }, []);

  const importBackupJson = useCallback(
    (rawJson: string) => {
      const parsed = storageService.parseImportedJson(rawJson);
      commitParentManagedState(() => parsed);
    },
    [commitParentManagedState]
  );

  const selectStudentProfile = useCallback((profileId: string) => {
    setSelectedStudentProfileId(profileId);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      parentState,
      isParentAdmin,
      managedProfiles,
      selectedStudentProfileId,
      selectStudentProfile,
      user,
      isLoaded,
      syncStatus,
      authNotice,
      needsExternalBrowser,
      signIn,
      signOut,
      dismissAuthNotice,
      isStepUnlocked,
      isWeeklyTestUnlocked,
      completeStep,
      recordWrongAnswer,
      markWrongNoteResolved,
      submitWeeklyTest,
      redeemShopItem,
      fulfillCoupon,
      addShopItem,
      updateShopItem,
      deleteShopItem,
      setTtsRate,
      updateStudentName,
      updateParentPin,
      exportBackupJson,
      importBackupJson,
    }),
    [
      state,
      parentState,
      isParentAdmin,
      managedProfiles,
      selectedStudentProfileId,
      selectStudentProfile,
      user,
      isLoaded,
      syncStatus,
      authNotice,
      needsExternalBrowser,
      signIn,
      signOut,
      dismissAuthNotice,
      isStepUnlocked,
      isWeeklyTestUnlocked,
      completeStep,
      recordWrongAnswer,
      markWrongNoteResolved,
      submitWeeklyTest,
      redeemShopItem,
      fulfillCoupon,
      addShopItem,
      updateShopItem,
      deleteShopItem,
      setTtsRate,
      updateStudentName,
      updateParentPin,
      exportBackupJson,
      importBackupJson,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
