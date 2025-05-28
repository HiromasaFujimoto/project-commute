import { holidays } from "japanese-public-holidays"; // 祝日判定用ライブラリ
// src/utils/calendar.ts
export function getCalendarMatrix(year: number, month: number) {
  const matrix: (number | null)[][] = [];
  const firstDay = new Date(year, month - 1, 1);
  const lastDate = new Date(year, month, 0).getDate();

  let week: (number | null)[] = Array(firstDay.getDay()).fill(null);
  for (let date = 1; date <= lastDate; date++) {
    week.push(date);
    if (week.length === 7) {
      matrix.push(week);
      week = [];
    }
  }

  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    matrix.push(week);
  }

  return matrix;
}

export function getHolidayName(date: Date): string | null {
  // JSTで年月日を取得
  const y = date.getFullYear();
  const m = ("0" + (date.getMonth() + 1)).slice(-2);
  const d = ("0" + date.getDate()).slice(-2);
  const ymd = `${y}-${m}-${d}`; // 'YYYY-MM-DD'
  const match = holidays.find((h) => h.date === ymd);
  return match?.name ?? null;
}
export function isHoliday(date: Date): boolean {
  return getHolidayName(date) !== null;
}
