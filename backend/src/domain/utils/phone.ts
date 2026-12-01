/**
 * Utility for normalizing Ethiopian mobile phone numbers.
 * Standardizes:
 * - "+251911223344" -> "0911223344"
 * - "251911223344"  -> "0911223344"
 * - "911223344"     -> "0911223344"
 * - "+251711223344" -> "0711223344"
 * - "251711223344"  -> "0711223344"
 * - "711223344"     -> "0711223344"
 * - Strips all spaces, dashes, dots, and parentheses.
 */
export function normalizeEthiopianPhone(rawPhone?: string | null): string {
  if (!rawPhone) return '';

  let cleaned = rawPhone.toString().replace(/[\s\-\(\)\.]+/g, '').trim();
  if (!cleaned) return '';

  if (cleaned.startsWith('+251')) {
    cleaned = '0' + cleaned.substring(4);
  } else if (cleaned.startsWith('251')) {
    cleaned = '0' + cleaned.substring(3);
  } else if ((cleaned.startsWith('9') || cleaned.startsWith('7')) && cleaned.length === 9) {
    cleaned = '0' + cleaned;
  }

  return cleaned;
}
