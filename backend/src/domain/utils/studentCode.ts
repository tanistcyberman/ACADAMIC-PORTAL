/**
 * Generates the next sequential student code for a grade level in the format:
 * STU-04-001, STU-04-002, ..., STU-10-001, STU-10-002
 * Ignores legacy 4-digit random codes (1000-9999) when computing the 3-digit counter,
 * while guaranteeing uniqueness against all existing codes.
 */
export function generateSequentialStudentCode(gradeLevel: number, existingCodes: Set<string>): string {
  const paddedGrade = gradeLevel.toString().padStart(2, '0');
  const prefix = `STU-${paddedGrade}-`;
  let maxSeq = 0;

  for (const code of existingCodes) {
    if (code && code.toUpperCase().startsWith(prefix)) {
      const suffix = code.slice(prefix.length).trim();
      if (/^\d{3}$/.test(suffix)) {
        const parsed = parseInt(suffix, 10);
        if (parsed > maxSeq) {
          maxSeq = parsed;
        }
      }
    }
  }

  let nextSeq = maxSeq + 1;
  let candidate = `${prefix}${nextSeq.toString().padStart(3, '0')}`;
  while (existingCodes.has(candidate)) {
    nextSeq += 1;
    candidate = `${prefix}${nextSeq.toString().padStart(3, '0')}`;
  }

  existingCodes.add(candidate);
  return candidate;
}
