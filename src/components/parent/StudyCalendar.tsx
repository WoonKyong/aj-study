import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { getLocalDateString } from '../../utils/streak';

interface StudyCalendarProps {
  studyDates: string[];
  lastStudyDate: string | null;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const StudyCalendar: React.FC<StudyCalendarProps> = ({
  studyDates,
  lastStudyDate,
}) => {
  const initialDate = useMemo(() => {
    if (lastStudyDate && /^\d{4}-\d{2}-\d{2}$/.test(lastStudyDate)) {
      const [y, m] = lastStudyDate.split('-').map(Number);
      return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [lastStudyDate]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  const studySet = useMemo(() => new Set(studyDates), [studyDates]);
  const todayStr = getLocalDateString();

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDayOfMonth }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
  const studiedThisMonth = studyDates.filter((d) => d.startsWith(monthPrefix)).length;

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="soft-card rounded-3xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-berry-50 text-berry-500 flex items-center justify-center">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-ink-900">월간 학습 출석부</h2>
            <p className="text-xs text-ink-500">
              {viewYear}년 {viewMonth + 1}월 학습일:{' '}
              <span className="font-extrabold text-berry-600">{studiedThisMonth}일</span> · 누적{' '}
              <span className="font-extrabold text-ink-900">{studyDates.length}일</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="이전 달"
            className="w-8 h-8 rounded-xl bg-cream-50 hover:bg-cream-100 border border-cream-200 flex items-center justify-center text-ink-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-en text-xs font-extrabold text-ink-900 px-1.5 min-w-[66px] text-center">
            {viewYear}.{String(viewMonth + 1).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="다음 달"
            className="w-8 h-8 rounded-xl bg-cream-50 hover:bg-cream-100 border border-cream-200 flex items-center justify-center text-ink-700 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day, idx) => (
          <span
            key={day}
            className={`text-[11px] font-extrabold py-1 ${
              idx === 0 ? 'text-berry-500' : idx === 6 ? 'text-lavender-500' : 'text-ink-500'
            }`}
          >
            {day}
          </span>
        ))}

        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const dateStr = `${monthPrefix}-${String(day).padStart(2, '0')}`;
          const studied = studySet.has(dateStr);
          const isToday = dateStr === todayStr;

          return (
            <div
              key={dateStr}
              title={studied ? `${dateStr} 학습 완료!` : dateStr}
              className={`h-9 rounded-xl flex flex-col items-center justify-center text-xs font-bold relative transition-all ${
                studied
                  ? 'bg-gradient-to-br from-berry-400 to-lavender-500 text-white shadow-xs font-extrabold'
                  : isToday
                    ? 'bg-butter-50 text-ink-900 border-2 border-butter-400 font-extrabold'
                    : 'bg-cream-50/70 text-ink-500'
              }`}
            >
              <span className="font-en leading-none">{day}</span>
              {studied && <Sparkles className="w-2.5 h-2.5 mt-0.5 text-butter-100" />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
