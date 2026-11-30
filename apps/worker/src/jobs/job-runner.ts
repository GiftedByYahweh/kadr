import { setTimeout as sleep } from 'node:timers/promises';
import { JobStatus, type JobType, type Logger } from '@kadr/shared';
import type { Job } from './entities/job.entity.ts';
import type { JobHandler } from './handlers/job-handler.ts';
import {
  JOB_CONCURRENCY,
  JOB_MAX_ATTEMPTS,
  JOB_POLL_INTERVAL_MS,
  jobService,
} from './job.service.ts';
import type { JobRepository } from './repositories/job.repository.ts';

export type JobHandlers = Record<JobType, JobHandler>;

export class JobRunner {
  private static readonly LOG_TAG = 'Jobs';

  private stopping = false;
  private loops: Promise<void>[] = [];

  constructor(
    private readonly jobRepository: JobRepository,
    private readonly handlers: JobHandlers,
    private readonly logger: Logger,
  ) {}

  start(): void {
    for (let slot = 0; slot < JOB_CONCURRENCY; slot++) {
      this.loops.push(this.loop());
    }
  }

  async stop(): Promise<void> {
    this.stopping = true;
    await Promise.all(this.loops);
  }

  private async loop(): Promise<void> {
    while (!this.stopping) {
      const processed = await this.tryProcessNext();
      if (!processed) await sleep(JOB_POLL_INTERVAL_MS);
    }
  }

  private async tryProcessNext(): Promise<boolean> {
    try {
      return await this.processNext();
    } catch (err: unknown) {
      this.logger.error(JobRunner.LOG_TAG, 'Job loop error', err);
      return false;
    }
  }

  private async processNext(): Promise<boolean> {
    const now = new Date();
    const job = await this.jobRepository.claimNext({ now });
    if (job) {
      await this.run(job);
      return true;
    }
    const exhausted = await this.jobRepository.releaseStale({
      lockedBefore: jobService.staleLockBefore(now),
      maxAttempts: JOB_MAX_ATTEMPTS,
    });
    for (const staleJob of exhausted) {
      await this.handlers[staleJob.type].fail(staleJob);
    }
    return false;
  }

  private async run(job: Job): Promise<void> {
    try {
      await this.handlers[job.type].handle(job);
    } catch (err: unknown) {
      await this.fail(job, err);
      return;
    }
    await this.jobRepository.update({
      id: job.id,
      status: JobStatus.DONE,
      lockedAt: null,
    });
  }

  private async fail(job: Job, err: unknown): Promise<void> {
    this.logger.error(JobRunner.LOG_TAG, `Job ${job.id} failed`, err);
    const lastError = err instanceof Error ? err.message : String(err);
    const isLastAttempt = jobService.isLastAttempt(job.attempts);
    if (isLastAttempt) {
      await this.jobRepository.update({
        id: job.id,
        status: JobStatus.FAILED,
        lastError,
        lockedAt: null,
      });
      await this.handlers[job.type].fail(job);
      return;
    }
    await this.jobRepository.update({
      id: job.id,
      status: JobStatus.PENDING,
      runAfter: jobService.retryAt(job.attempts, new Date()),
      lastError,
      lockedAt: null,
    });
  }
}
