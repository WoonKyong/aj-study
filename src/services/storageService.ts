import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_SHOP_ITEMS, V2_ADDED_SHOP_ITEM_IDS } from '../data/defaultShopItems';
import type { UserProgressState } from '../types';
import { OperationType, db, handleFirestoreError } from './firebase';

export const CURRENT_SCHEMA_VERSION = 2;
export const PARENT_ADMIN_EMAIL = 'bh98013@gmail.com';
const COLLECTION_NAME = 'studyProfiles';

export function isParentAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.toLowerCase() === PARENT_ADMIN_EMAIL);
}

export function createInitialState(): UserProgressState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    coins: 0,
    totalCoinsEarned: 0,
    streakCount: 0,
    lastStudyDate: null,
    studyDates: [],
    completedSteps: {},
    earnedBadges: [],
    wrongNotes: {},
    weeklyTestHistory: [],
    weeklyBestRewardTier: {},
    shopItems: DEFAULT_SHOP_ITEMS.map((item) => ({ ...item })),
    coupons: [],
    settings: {
      studentName: '아진',
      parentPin: '0000',
      ttsRate: 1.0,
    },
  };
}

export interface StudyProfileDocument extends UserProgressState {
  ownerId: string;
  updatedAt: string;
}

export interface StudentProfileRecord {
  profileId: string;
  state: UserProgressState;
  updatedAt: string;
}

/**
 * Storage abstraction interface backed by Cloud Firestore (studyProfiles/{uid}).
 */
export interface IStorageService {
  loadProfile(uid: string): Promise<UserProgressState | null>;
  saveProfile(uid: string, state: UserProgressState): Promise<void>;
  subscribeProfile(
    uid: string,
    onData: (state: UserProgressState | null) => void,
    onError?: (err: unknown) => void
  ): Unsubscribe;
  subscribeAllProfiles(
    onData: (profiles: StudentProfileRecord[]) => void,
    onError?: (err: unknown) => void
  ): Unsubscribe;
  exportToJson(state: UserProgressState): string;
  parseImportedJson(rawJson: string): UserProgressState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sanitizeState(raw: unknown): UserProgressState {
  const base = createInitialState();
  if (!isRecord(raw)) return base;

  const rawSchemaVersion =
    typeof raw.schemaVersion === 'number' && Number.isFinite(raw.schemaVersion)
      ? raw.schemaVersion
      : 1;

  const settingsRaw = isRecord(raw.settings) ? raw.settings : {};
  const studentName =
    typeof settingsRaw.studentName === 'string' && settingsRaw.studentName.trim().length > 0
      ? settingsRaw.studentName.trim().slice(0, 20)
      : base.settings.studentName;
  const parentPin =
    typeof settingsRaw.parentPin === 'string' && /^\d{4}$/.test(settingsRaw.parentPin)
      ? settingsRaw.parentPin
      : base.settings.parentPin;
  const ttsRate = settingsRaw.ttsRate === 0.75 ? 0.75 : 1.0;

  let shopItems: UserProgressState['shopItems'] =
    Array.isArray(raw.shopItems) && raw.shopItems.length > 0
      ? (raw.shopItems as UserProgressState['shopItems']).slice(0, 50)
      : base.shopItems;

  // Migrate existing v1 profiles to include newly added v2 default shop vouchers once
  if (rawSchemaVersion < 2) {
    const existingIds = new Set(shopItems.map((item) => item.id));
    const additions = DEFAULT_SHOP_ITEMS.filter(
      (item) =>
        (V2_ADDED_SHOP_ITEM_IDS as readonly string[]).includes(item.id) &&
        !existingIds.has(item.id)
    );
    if (additions.length > 0) {
      shopItems = [...shopItems, ...additions]
        .sort((a, b) => a.cost - b.cost)
        .slice(0, 50);
    }
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    coins:
      typeof raw.coins === 'number' && Number.isFinite(raw.coins)
        ? Math.max(0, Math.floor(raw.coins))
        : 0,
    totalCoinsEarned:
      typeof raw.totalCoinsEarned === 'number' && Number.isFinite(raw.totalCoinsEarned)
        ? Math.max(0, Math.floor(raw.totalCoinsEarned))
        : 0,
    streakCount:
      typeof raw.streakCount === 'number' && Number.isFinite(raw.streakCount)
        ? Math.max(0, Math.floor(raw.streakCount))
        : 0,
    lastStudyDate: typeof raw.lastStudyDate === 'string' ? raw.lastStudyDate : null,
    studyDates: Array.isArray(raw.studyDates)
      ? raw.studyDates.filter((d): d is string => typeof d === 'string').slice(0, 3660)
      : [],
    completedSteps: isRecord(raw.completedSteps)
      ? (raw.completedSteps as UserProgressState['completedSteps'])
      : {},
    earnedBadges: Array.isArray(raw.earnedBadges)
      ? (raw.earnedBadges as UserProgressState['earnedBadges']).slice(0, 200)
      : [],
    wrongNotes: isRecord(raw.wrongNotes)
      ? (raw.wrongNotes as UserProgressState['wrongNotes'])
      : {},
    weeklyTestHistory: Array.isArray(raw.weeklyTestHistory)
      ? (raw.weeklyTestHistory as UserProgressState['weeklyTestHistory']).slice(0, 200)
      : [],
    weeklyBestRewardTier: isRecord(raw.weeklyBestRewardTier)
      ? (raw.weeklyBestRewardTier as Record<string, number>)
      : {},
    shopItems,
    coupons: Array.isArray(raw.coupons)
      ? (raw.coupons as UserProgressState['coupons']).slice(0, 200)
      : [],
    settings: {
      studentName,
      parentPin,
      ttsRate,
    },
  };
}

function buildFirestorePayload(uid: string, state: UserProgressState): StudyProfileDocument {
  const clean = sanitizeState(state);
  return {
    ownerId: uid,
    schemaVersion: clean.schemaVersion,
    coins: clean.coins,
    totalCoinsEarned: clean.totalCoinsEarned,
    streakCount: clean.streakCount,
    lastStudyDate: clean.lastStudyDate,
    studyDates: clean.studyDates,
    completedSteps: clean.completedSteps,
    earnedBadges: clean.earnedBadges,
    wrongNotes: clean.wrongNotes,
    weeklyTestHistory: clean.weeklyTestHistory,
    weeklyBestRewardTier: clean.weeklyBestRewardTier,
    shopItems: clean.shopItems,
    coupons: clean.coupons,
    settings: clean.settings,
    updatedAt: new Date().toISOString(),
  };
}

class FirestoreStorageService implements IStorageService {
  async loadProfile(uid: string): Promise<UserProgressState | null> {
    const path = `${COLLECTION_NAME}/${uid}`;
    try {
      const snap = await getDoc(doc(db, COLLECTION_NAME, uid));
      if (!snap.exists()) return null;
      return sanitizeState(snap.data());
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  async saveProfile(uid: string, state: UserProgressState): Promise<void> {
    const path = `${COLLECTION_NAME}/${uid}`;
    try {
      const payload = buildFirestorePayload(uid, state);
      await setDoc(doc(db, COLLECTION_NAME, uid), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  subscribeProfile(
    uid: string,
    onData: (state: UserProgressState | null) => void,
    onError?: (err: unknown) => void
  ): Unsubscribe {
    const path = `${COLLECTION_NAME}/${uid}`;
    return onSnapshot(
      doc(db, COLLECTION_NAME, uid),
      (snap) => {
        if (!snap.exists()) {
          onData(null);
          return;
        }
        onData(sanitizeState(snap.data()));
      },
      (err) => {
        if (onError) {
          onError(err);
        }
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch {
          // Already logged structured FirestoreErrorInfo
        }
      }
    );
  }

  subscribeAllProfiles(
    onData: (profiles: StudentProfileRecord[]) => void,
    onError?: (err: unknown) => void
  ): Unsubscribe {
    return onSnapshot(
      collection(db, COLLECTION_NAME),
      (snap) => {
        const records: StudentProfileRecord[] = snap.docs.map((d) => {
          const raw = d.data();
          const updatedAt =
            isRecord(raw) && typeof raw.updatedAt === 'string' ? raw.updatedAt : '';
          return {
            profileId: d.id,
            state: sanitizeState(raw),
            updatedAt,
          };
        });
        // Rank student profiles with real study activity first
        records.sort((a, b) => {
          const stepsDiff =
            Object.keys(b.state.completedSteps).length -
            Object.keys(a.state.completedSteps).length;
          if (stepsDiff !== 0) return stepsDiff;
          const coinsDiff = b.state.totalCoinsEarned - a.state.totalCoinsEarned;
          if (coinsDiff !== 0) return coinsDiff;
          return b.updatedAt.localeCompare(a.updatedAt);
        });
        onData(records);
      },
      (err) => {
        if (onError) {
          onError(err);
        }
        try {
          handleFirestoreError(err, OperationType.LIST, COLLECTION_NAME);
        } catch {
          // Already logged structured FirestoreErrorInfo
        }
      }
    );
  }

  exportToJson(state: UserProgressState): string {
    return JSON.stringify(
      {
        app: 'aj-english-challenge',
        exportedAt: new Date().toISOString(),
        data: sanitizeState(state),
      },
      null,
      2
    );
  }

  parseImportedJson(rawJson: string): UserProgressState {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new Error('올바른 JSON 파일 형식이 아닙니다.');
    }

    if (!isRecord(parsed)) {
      throw new Error('백업 데이터 형식이 올바르지 않습니다.');
    }

    const payload = isRecord(parsed.data) ? parsed.data : parsed;
    if (!('settings' in payload) && !('coins' in payload) && !('completedSteps' in payload)) {
      throw new Error('영어 챌린지 백업 파일이 아닌 것 같아요.');
    }

    return sanitizeState(payload);
  }
}

export const storageService: IStorageService = new FirestoreStorageService();
