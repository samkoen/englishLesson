const DAY_MS = 24 * 60 * 60 * 1000;

/** Day number in the student's time zone. `tzOffsetMinutes` = minutes ahead of UTC (Israel: 120 or 180). */
function localDay(date: Date, tzOffsetMinutes: number): number {
  return Math.floor((date.getTime() + tzOffsetMinutes * 60_000) / DAY_MS);
}

/**
 * Number of consecutive days with activity, ending today.
 * A streak that ended yesterday still counts, so it is not lost before the student plays today.
 */
export function computeStreak(activityDates: Date[], now: Date, tzOffsetMinutes = 0): number {
  const days = new Set(activityDates.map((date) => localDay(date, tzOffsetMinutes)));
  const today = localDay(now, tzOffsetMinutes);
  let day = days.has(today) ? today : today - 1;
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day--;
  }
  return streak;
}
