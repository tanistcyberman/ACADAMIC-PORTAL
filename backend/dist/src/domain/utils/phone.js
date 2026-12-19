"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeEthiopianPhone = normalizeEthiopianPhone;
function normalizeEthiopianPhone(rawPhone) {
    if (!rawPhone)
        return '';
    let cleaned = rawPhone.toString().replace(/[\s\-\(\)\.]+/g, '').trim();
    if (!cleaned)
        return '';
    if (cleaned.startsWith('+251')) {
        cleaned = '0' + cleaned.substring(4);
    }
    else if (cleaned.startsWith('251')) {
        cleaned = '0' + cleaned.substring(3);
    }
    else if ((cleaned.startsWith('9') || cleaned.startsWith('7')) && cleaned.length === 9) {
        cleaned = '0' + cleaned;
    }
    return cleaned;
}
//# sourceMappingURL=phone.js.map