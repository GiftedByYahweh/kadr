import type { JobStatus } from '@kadr/shared';
import type { Job } from '../entities/job.entity.ts';

export interface ClaimNextInput {
  now: Date;
}

export interface UpdateInput {
  id: string;
  status?: JobStatus;
  runAfter?: Date;
  lastError?: string | null;
  lockedAt?: Date | null;
}

export interface ReleaseStaleInput {
  lockedBefore: Date;
  maxAttempts: number;
}

export interface JobRepository {
  claimNext(input: ClaimNextInput): Promise<Job | null>;
  update(input: UpdateInput): Promise<void>;
  releaseStale(input: ReleaseStaleInput): Promise<Job[]>;
}
