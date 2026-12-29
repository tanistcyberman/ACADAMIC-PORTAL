/**
 * Normalizes a student section value strictly for Grade 9.
 * - For any grade other than 9, section is always null.
 * - For Grade 9, normalizes variants like "9B", "9-B", "9 B", "b" -> "B"
 *   (and generally "9X", "9-X", "9 X", "x" -> "X").
 */
export function normalizeStudentSection(
  gradeLevel: number,
  rawSection?: string | null
): string | null {
  if (gradeLevel !== 9) return null;
  if (rawSection === undefined || rawSection === null) return null;

  const trimmed = rawSection.toString().trim();
  if (!trimmed) return null;

  const gradePrefixed = trimmed.match(/^9[\s-]*([a-zA-Z])$/);
  if (gradePrefixed) {
    return gradePrefixed[1].toUpperCase();
  }

  const singleLetter = trimmed.match(/^([a-zA-Z])$/);
  if (singleLetter) {
    return singleLetter[1].toUpperCase();
  }

  return trimmed.toUpperCase();
}

export interface SectionValidationResult {
  section: string | null;
  error: string | null;
}

/**
 * Validates and normalizes an incoming section value for student create,
 * update, and CSV import flows. Section is optional and only applied/validated
 * when gradeLevel === 9; all other grades always resolve to null with no error.
 */
export function validateAndNormalizeSection(
  gradeLevel: number,
  rawSection?: string | null
): SectionValidationResult {
  if (gradeLevel !== 9) {
    return { section: null, error: null };
  }

  if (rawSection === undefined || rawSection === null) {
    return { section: null, error: null };
  }

  const trimmed = rawSection.toString().trim();
  if (!trimmed) {
    return { section: null, error: null };
  }

  const normalized = normalizeStudentSection(gradeLevel, trimmed);
  if (!normalized || !/^[A-Z]$/.test(normalized)) {
    return {
      section: null,
      error: 'For Grade 9, section must be B, 9B, 9-B (or a single letter) / ለ9ኛ ክፍል ሴክሽን B, 9B ወይም 9-B መሆን አለበት'
    };
  }

  return { section: normalized, error: null };
}
