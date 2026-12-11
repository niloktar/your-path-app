/**
 * Form doğrulama ve biçimlendirme yardımcıları
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BIRTH_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

/**
 * Kullanıcı yazarken doğum tarihini YYYY-MM-DD formatına yumuşakça biçimlendirir.
 */
export function formatBirthDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

/**
 * YYYY-MM-DD formatını, gerçek takvim gününü ve makul yaş aralığını (13–110) doğrular.
 */
export function validateBirthDate(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Doğum tarihinizi YYYY-AA-GG formatında girin.";
  }

  const match = BIRTH_DATE_REGEX.exec(trimmed);
  if (!match) {
    return "Format YYYY-AA-GG olmalı (örn. 1997-04-18).";
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12) {
    return "Geçerli bir ay girin (01–12).";
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!isRealCalendarDate) {
    return "Takvimde geçerli bir tarih girin.";
  }

  const now = new Date();
  const minYear = now.getFullYear() - 110;
  const maxDate = new Date(
    Date.UTC(now.getFullYear() - 13, now.getMonth(), now.getDate())
  );

  if (year < minYear || date > now) {
    return "Geçerli bir doğum yılı girin.";
  }

  if (date > maxDate) {
    return "Kulübe katılmak için en az 13 yaşında olmalısınız.";
  }

  return null;
}

/**
 * Kullanıcı için okunabilir ve benzersiz bir davet kodu üretir (örn: YP-ELIF4K8)
 */
export function generateReferralCode(firstName: string, uid: string): string {
  const cleanName = firstName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 4);

  const prefix = cleanName.length >= 2 ? cleanName : "CLUB";
  const uidChunk = uid
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-4)
    .toUpperCase();

  return `YP-${prefix}${uidChunk}`;
}

export function normalizeReferralInput(value: string): string | null {
  const trimmed = value.trim().toUpperCase();
  return trimmed.length > 0 ? trimmed : null;
}
