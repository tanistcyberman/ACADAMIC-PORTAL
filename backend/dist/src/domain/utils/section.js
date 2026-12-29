"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeStudentSection = normalizeStudentSection;
exports.validateAndNormalizeSection = validateAndNormalizeSection;
function normalizeStudentSection(gradeLevel, rawSection) {
    if (gradeLevel !== 9)
        return null;
    if (rawSection === undefined || rawSection === null)
        return null;
    const trimmed = rawSection.toString().trim();
    if (!trimmed)
        return null;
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
function validateAndNormalizeSection(gradeLevel, rawSection) {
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
//# sourceMappingURL=section.js.map