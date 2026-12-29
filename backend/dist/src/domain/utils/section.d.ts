export declare function normalizeStudentSection(gradeLevel: number, rawSection?: string | null): string | null;
export interface SectionValidationResult {
    section: string | null;
    error: string | null;
}
export declare function validateAndNormalizeSection(gradeLevel: number, rawSection?: string | null): SectionValidationResult;
