import { parseDate, getDayOfWeek, CalendarDate } from "@internationalized/date";

export type DayCode = "Seg" | "Ter" | "Qua" | "Qui" | "Sex" | "Sáb" | "Dom";

const dayCodeToNumber: Record<DayCode, number> = {
  "Dom": 0,
  "Seg": 1,
  "Ter": 2,
  "Qua": 3,
  "Qui": 4,
  "Sex": 5,
  "Sáb": 6,
};

/**
 * Extrapolates a list of Date objects based on a start date, end date, and specific days of the week.
 */
export function extrapolateScheduleDates(
  startDateStr: string,
  endDateStr: string,
  days: DayCode[]
): Date[] {
  if (!startDateStr || !endDateStr || days.length === 0) return [];

  const targetDayNumbers = days.map(d => dayCodeToNumber[d]);
  
  // Create JS Date objects to easily iterate
  // Assume YYYY-MM-DD
  const start = new Date(startDateStr + "T00:00:00");
  const end = new Date(endDateStr + "T00:00:00");
  
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) return [];

  const dates: Date[] = [];
  const current = new Date(start);

  while (current <= end) {
    if (targetDayNumbers.includes(current.getDay())) {
      dates.push(new Date(current));
    }
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

/**
 * Helper to generate empty lesson plans for bulk insert
 */
export function generateEmptyLessonPlans(
  classId: string,
  professorId: string,
  dates: Date[],
  startTime: string
) {
  return dates.map(date => {
    // Format YYYY-MM-DD
    const isoDate = date.toISOString().split('T')[0];
    return {
      class_id: classId,
      professor_id: professorId,
      theme: "", // Empty string is fine for NOT NULL
      date: isoDate,
      start_time: startTime || null,
    };
  });
}
