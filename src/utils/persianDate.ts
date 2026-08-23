/**
 * Persian (Jalali / Shamsi) & Gregorian calendar helper functions
 */

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد',
  'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر',
  'دی', 'بهمن', 'اسفند'
];

export const PERSIAN_WEEK_DAYS = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'
];

export const ENGLISH_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const ENGLISH_WEEK_DAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

/**
 * Convert English digits to Persian digits
 */
export function toPersianDigits(n: number | string): string {
  const str = String(n);
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return str.replace(/[0-9]/g, (w) => persianDigits[parseInt(w, 10)]);
}

/**
 * Converts Gregorian date to Jalali (Solar Hijri) date
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = (gy <= 1600) ? 0 : 979;
  let gy2 = (gy <= 1600) ? gy - 621 : gy - 1600;
  const gy2_leap = (gy2 > 0) ? Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) : 0;
  let gy_days = 365 * gy2 + gy2_leap + g_d_m[gm - 1] + gd - 1;
  if (gm > 2 && ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0))) {
    gy_days++;
  }
  jy += 33 * Math.floor(gy_days / 12053);
  gy_days %= 12053;
  jy += 4 * Math.floor(gy_days / 1461);
  gy_days %= 1461;
  if (gy_days > 365) {
    jy += Math.floor((gy_days - 1) / 365);
    gy_days = (gy_days - 1) % 365;
  }
  let jm: number;
  let jd: number;
  if (gy_days < 186) {
    jm = 1 + Math.floor(gy_days / 31);
    jd = 1 + (gy_days % 31);
  } else {
    jm = 7 + Math.floor((gy_days - 186) / 30);
    jd = 1 + ((gy_days - 186) % 30);
  }
  return { jy, jm, jd };
}

/**
 * Converts Jalali date to Gregorian Date object
 */
export function jalaliToGregorian(jy: number, jm: number, jd: number): Date {
  let sal_a = [0, 31, 62, 93, 124, 155, 186, 216, 246, 276, 306, 336];
  let jy_adj = jy - 979;
  let j_day_no = 365 * jy_adj + Math.floor(jy_adj / 33) * 8 + Math.floor(((jy_adj % 33) + 3) / 4) + sal_a[jm - 1] + jd - 1;
  let g_day_no = j_day_no + 79;

  let gy = 1600 + 400 * Math.floor(g_day_no / 146097);
  g_day_no %= 146097;

  let leap = true;
  if (g_day_no >= 36525) {
    g_day_no--;
    gy += 100 * Math.floor(g_day_no / 36524);
    g_day_no %= 36524;

    if (g_day_no >= 365) {
      g_day_no++;
    } else {
      leap = false;
    }
  }

  gy += 4 * Math.floor(g_day_no / 1461);
  g_day_no %= 1461;

  if (g_day_no >= 366) {
    leap = false;
    g_day_no--;
    gy += Math.floor(g_day_no / 365);
    g_day_no %= 365;
  }

  let gd_m = [0, 31, (leap ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  while (gm < 12 && g_day_no >= gd_m[gm + 1]) {
    g_day_no -= gd_m[gm + 1];
    gm++;
  }
  let gd = g_day_no + 1;
  gm += 1;

  return new Date(gy, gm - 1, gd);
}

/**
 * Format date string YYYY-MM-DD from Date
 */
export function formatISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Get detailed formatted info for a date string
 */
export function getFormattedDateInfo(dateStr: string, usePersianDigits = true) {
  const date = parseISODate(dateStr);
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();
  const dayOfWeekIndex = date.getDay(); // 0 = Sunday, 6 = Saturday

  const { jy, jm, jd } = gregorianToJalali(gy, gm, gd);

  const persianDayName = PERSIAN_WEEK_DAYS[dayOfWeekIndex];
  const persianMonthName = PERSIAN_MONTHS[jm - 1];

  const englishDayName = ENGLISH_WEEK_DAYS[dayOfWeekIndex];
  const englishMonthName = ENGLISH_MONTHS[gm - 1];

  const todayStr = formatISODate(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatISODate(tomorrow);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatISODate(yesterday);

  let relativeLabel = '';
  if (dateStr === todayStr) relativeLabel = 'امروز';
  else if (dateStr === tomorrowStr) relativeLabel = 'فردا';
  else if (dateStr === yesterdayStr) relativeLabel = 'دیروز';

  const persianFormatted = `${persianDayName}، ${usePersianDigits ? toPersianDigits(jd) : jd} ${persianMonthName} ${usePersianDigits ? toPersianDigits(jy) : jy}`;
  const shortPersianDate = `${usePersianDigits ? toPersianDigits(jy) : jy}/${usePersianDigits ? toPersianDigits(String(jm).padStart(2, '0')) : String(jm).padStart(2, '0')}/${usePersianDigits ? toPersianDigits(String(jd).padStart(2, '0')) : String(jd).padStart(2, '0')}`;
  const englishFormatted = `${englishDayName}, ${englishMonthName} ${gd}, ${gy}`;

  return {
    date,
    dateStr,
    jalaliYear: jy,
    jalaliMonth: jm,
    jalaliDay: jd,
    persianDayName,
    persianMonthName,
    persianFormatted,
    shortPersianDate,
    englishFormatted,
    relativeLabel,
    isToday: dateStr === todayStr,
  };
}

export function shiftDate(dateStr: string, days: number): string {
  const d = parseISODate(dateStr);
  d.setDate(d.getDate() + days);
  return formatISODate(d);
}

/**
 * Get days in current week (Saturday to Friday in Persian calendar)
 */
export function getWeekDays(centerDateStr: string): string[] {
  const date = parseISODate(centerDateStr);
  const day = date.getDay(); // 0 is Sunday, 6 is Saturday
  // In Persian calendar, week starts on Saturday (which is day 6 in JS Date)
  const diffToSaturday = (day + 1) % 7;
  const saturday = new Date(date);
  saturday.setDate(date.getDate() - diffToSaturday);

  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(saturday);
    cur.setDate(saturday.getDate() + i);
    days.push(formatISODate(cur));
  }
  return days;
}
