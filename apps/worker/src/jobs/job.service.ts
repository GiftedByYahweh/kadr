export const JOB_MAX_ATTEMPTS = 3;
export const JOB_CONCURRENCY = 2;
export const JOB_POLL_INTERVAL_MS = 2_000;
export const JOB_STALE_LOCK_MS = 10 * 60 * 1_000;
export const JOB_RETRY_BASE_DELAY_MS = 60 * 1_000;

export const jobService = {
  isLastAttempt(attempts: number): boolean {
    return attempts >= JOB_MAX_ATTEMPTS;
  },

  retryAt(attempts: number, now: Date): Date {
    const delay = JOB_RETRY_BASE_DELAY_MS * 2 ** (attempts - 1);
    return new Date(now.getTime() + delay);
  },

  staleLockBefore(now: Date): Date {
    return new Date(now.getTime() - JOB_STALE_LOCK_MS);
  },
};
