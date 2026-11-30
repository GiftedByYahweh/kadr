import type { Job } from '../entities/job.entity.ts';

export interface JobHandler {
  handle(job: Job): Promise<void>;
  fail(job: Job): Promise<void>;
}
