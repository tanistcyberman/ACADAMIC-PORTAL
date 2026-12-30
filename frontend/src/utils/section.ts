/**
 * Frontend helpers for Grade 9-only section normalization and display.
 * Non-Grade 9 records always resolve to null and omit section badges in the UI.
 */
export const GRADE_9_SECTION_OPTIONS = ['B', 'A'] as const;

export function normalizeSectionForGrade(
  gradeLevel: number | undefined | null,
  rawSection?: string | null
): string | null {
  if (Number(gradeLevel) !== 9) return null;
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

export function hasGrade9Section(
  gradeLevel: number | undefined | null,
  section?: string | null
): boolean {
  return Number(gradeLevel) === 9 && Boolean(normalizeSectionForGrade(gradeLevel, section));
}

export function formatSectionLabel(
  gradeLevel: number | undefined | null,
  section?: string | null
): string {
  const normalized = normalizeSectionForGrade(gradeLevel, section);
  if (!normalized) return '';
  return `9${normalized}`;
}
