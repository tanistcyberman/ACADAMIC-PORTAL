"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PassStatus = exports.PassStatusType = void 0;
var PassStatusType;
(function (PassStatusType) {
    PassStatusType["PASSED"] = "PASSED";
    PassStatusType["FAILED"] = "FAILED";
    PassStatusType["PENDING"] = "PENDING";
    PassStatusType["MID_ENTERED"] = "MID_ENTERED";
    PassStatusType["FINAL_ENTERED"] = "FINAL_ENTERED";
})(PassStatusType || (exports.PassStatusType = PassStatusType = {}));
class PassStatus {
    constructor(status) {
        this.status = status;
    }
    getStatus() {
        return this.status;
    }
    isPassed() {
        return this.status === PassStatusType.PASSED;
    }
    static determine(totalScore, hasMid = false, hasFinal = false) {
        if (totalScore) {
            return totalScore.getValue() >= PassStatus.PASSING_THRESHOLD
                ? new PassStatus(PassStatusType.PASSED)
                : new PassStatus(PassStatusType.FAILED);
        }
        if (hasMid && hasFinal) {
            return new PassStatus(PassStatusType.PENDING);
        }
        if (hasMid) {
            return new PassStatus(PassStatusType.MID_ENTERED);
        }
        if (hasFinal) {
            return new PassStatus(PassStatusType.FINAL_ENTERED);
        }
        return new PassStatus(PassStatusType.PENDING);
    }
    static fromString(val) {
        const upper = (val || '').toUpperCase();
        if (upper === 'PASSED')
            return new PassStatus(PassStatusType.PASSED);
        if (upper === 'FAILED')
            return new PassStatus(PassStatusType.FAILED);
        if (upper === 'MID_ENTERED')
            return new PassStatus(PassStatusType.MID_ENTERED);
        if (upper === 'FINAL_ENTERED')
            return new PassStatus(PassStatusType.FINAL_ENTERED);
        return new PassStatus(PassStatusType.PENDING);
    }
}
exports.PassStatus = PassStatus;
PassStatus.PASSING_THRESHOLD = 50.0;
//# sourceMappingURL=PassStatus.js.map