"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSequentialStudentCode = generateSequentialStudentCode;
function generateSequentialStudentCode(gradeLevel, existingCodes) {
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
//# sourceMappingURL=studentCode.js.map