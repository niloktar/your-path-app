import type { Timestamp } from "firebase/firestore";

export type DateLike = Timestamp | Date | string | number | null | undefined;

/**
 * Cihaz yerel saatine göre bugünün YYYY-MM-DD anahtarını döner.
 */
export function getTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Kullanıcının birthDate (YYYY-MM-DD) ay-gün değeri bugünle eşleşiyorsa true döner.
 */
export function isBirthdayToday(
  birthDate: string | null | undefined,
  now: Date = new Date()
): boolean {
  if (!birthDate) return false;
  const parts = birthDate.trim().split("-");
  if (parts.length !== 3) return false;

  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (Number.isNaN(month) || Number.isNaN(day)) return false;

  return now.getMonth() + 1 === month && now.getDate() === day;
}

/**
 * Firestore Timestamp, ISO string veya Date değerini güvenle Date nesnesine çevirir.
 */
export function toDateObject(value: DateLike): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    return value.toDate();
  }
  const parsed = new Date(value as string | number);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const MONTHS_SHORT_TR = [
  "OCA",
  "ŞUB",
  "MAR",
  "NİS",
  "MAY",
  "HAZ",
  "TEM",
  "AĞU",
  "EYL",
  "EKİ",
  "KAS",
  "ARA",
];

const MONTHS_FULL_TR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

const DAYS_SHORT_TR = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export interface FormattedEventDate {
  dayNumber: string;
  monthShort: string;
  weekdayTime: string;
  fullLabel: string;
}

export function formatEventDateParts(value: DateLike): FormattedEventDate {
  const date = toDateObject(value);
  if (!date) {
    return {
      dayNumber: "--",
      monthShort: "---",
      weekdayTime: "Tarih duyurulacak",
      fullLabel: "Tarih duyurulacak",
    };
  }

  const dayNumber = String(date.getDate()).padStart(2, "0");
  const monthShort = MONTHS_SHORT_TR[date.getMonth()] ?? "";
  const monthFull = MONTHS_FULL_TR[date.getMonth()] ?? "";
  const weekday = DAYS_SHORT_TR[date.getDay()] ?? "";
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return {
    dayNumber,
    monthShort,
    weekdayTime: `${weekday} · ${hours}:${minutes}`,
    fullLabel: `${date.getDate()} ${monthFull}, ${weekday} · ${hours}:${minutes}`,
  };
}

export function formatHistoryDate(value: DateLike): string {
  const date = toDateObject(value);
  if (!date) return "Az önce";

  const day = date.getDate();
  const month = MONTHS_FULL_TR[date.getMonth()] ?? "";
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} · ${hours}:${minutes}`;
}

export function isVideoMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return (
    clean.endsWith(".mp4") ||
    clean.endsWith(".mov") ||
    clean.endsWith(".webm") ||
    clean.endsWith(".m3u8")
  );
}
