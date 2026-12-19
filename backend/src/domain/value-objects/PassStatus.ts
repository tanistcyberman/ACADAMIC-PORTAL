import { TotalScore } from './TotalScore';

export enum PassStatusType {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
  MID_ENTERED = 'MID_ENTERED',
  FINAL_ENTERED = 'FINAL_ENTERED'
}

export class PassStatus {
  public static readonly PASSING_THRESHOLD = 50.0;
  private readonly status: PassStatusType;

  constructor(status: PassStatusType) {
    this.status = status;
  }

  public getStatus(): PassStatusType {
    return this.status;
  }

  public isPassed(): boolean {
    return this.status === PassStatusType.PASSED;
  }

  public static determine(totalScore: TotalScore | null, hasMid: boolean = false, hasFinal: boolean = false): PassStatus {
    // If both marks present, determine pass/fail
    if (totalScore) {
      return totalScore.getValue() >= PassStatus.PASSING_THRESHOLD
        ? new PassStatus(PassStatusType.PASSED)
        : new PassStatus(PassStatusType.FAILED);
    }
    // Partial marks - show which is entered
    if (hasMid && hasFinal) {
      return new PassStatus(PassStatusType.PENDING); // Both entered but total not calculated (shouldn't happen)
    }
    if (hasMid) {
      return new PassStatus(PassStatusType.MID_ENTERED);
    }
    if (hasFinal) {
      return new PassStatus(PassStatusType.FINAL_ENTERED);
    }
    return new PassStatus(PassStatusType.PENDING);
  }

  public static fromString(val: string): PassStatus {
    const upper = (val || '').toUpperCase();
    if (upper === 'PASSED') return new PassStatus(PassStatusType.PASSED);
    if (upper === 'FAILED') return new PassStatus(PassStatusType.FAILED);
    if (upper === 'MID_ENTERED') return new PassStatus(PassStatusType.MID_ENTERED);
    if (upper === 'FINAL_ENTERED') return new PassStatus(PassStatusType.FINAL_ENTERED);
    return new PassStatus(PassStatusType.PENDING);
  }
}
