export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(reference: Date = new Date()): string {
  const d = new Date(reference);
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
}

export function computeUpdatedStreak(
  currentStreak: number,
  lastStudyDate: string | null,
  studyDates: string[]
): { streakCount: number; lastStudyDate: string; studyDates: string[] } {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const uniqueDates = studyDates.includes(today) ? studyDates : [...studyDates, today];

  if (lastStudyDate === today) {
    return {
      streakCount: Math.max(1, currentStreak),
      lastStudyDate: today,
      studyDates: uniqueDates,
    };
  }

  if (lastStudyDate === yesterday) {
    return {
      streakCount: currentStreak + 1,
      lastStudyDate: today,
      studyDates: uniqueDates,
    };
  }

  return {
    streakCount: 1,
    lastStudyDate: today,
    studyDates: uniqueDates,
  };
}

export function getDisplayStreak(currentStreak: number, lastStudyDate: string | null): number {
  if (!lastStudyDate) return 0;
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  if (lastStudyDate === today || lastStudyDate === yesterday) {
    return currentStreak;
  }
  return 0;
}
