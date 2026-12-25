import rawCurriculum from './curriculum.json';
import type { CurriculumData, StepCurriculum, WeekCurriculum } from '../types';

export const curriculumData: CurriculumData = rawCurriculum as CurriculumData;

export function getWeeks(): WeekCurriculum[] {
  return curriculumData.weeks;
}

export function getWeekById(weekId: string): WeekCurriculum | undefined {
  return curriculumData.weeks.find((w) => w.id === weekId);
}

export function getStepById(
  weekId: string,
  stepId: string
): { week: WeekCurriculum; step: StepCurriculum } | undefined {
  const week = getWeekById(weekId);
  if (!week) return undefined;
  const step = week.steps.find((s) => s.id === stepId);
  if (!step) return undefined;
  return { week, step };
}
