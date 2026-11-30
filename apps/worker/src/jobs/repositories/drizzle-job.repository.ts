import { JobStatus } from '@kadr/shared';
import { and, asc, eq, inArray, lt, lte, sql } from 'drizzle-orm';
import { type DbProvider, jobsTable } from '@kadr/db';
import type { Job } from '../entities/job.entity.ts';
import { jobMapper } from '../mappers/job.mapper.ts';
import type {
  ClaimNextInput,
  JobRepository,
  ReleaseStaleInput,
  UpdateInput,
} from './job.repository.ts';

export class DrizzleJobRepository implements JobRepository {
  constructor(private readonly db: DbProvider) {}

  async claimNext(input: ClaimNextInput): Promise<Job | null> {
    const db = this.db.current();
    const nextId = db
      .select({ id: jobsTable.id })
      .from(jobsTable)
      .where(
        and(
          eq(jobsTable.status, JobStatus.PENDING),
          lte(jobsTable.runAfter, input.now),
        ),
      )
      .orderBy(asc(jobsTable.runAfter))
      .limit(1)
      .for('update', { skipLocked: true });
    const rows = await db
      .update(jobsTable)
      .set({
        status: JobStatus.RUNNING,
        lockedAt: input.now,
        attempts: sql`${jobsTable.attempts} + 1`,
      })
      .where(inArray(jobsTable.id, nextId))
      .returning();
    const row = rows[0];
    if (!row) return null;
    return jobMapper.toEntity(row);
  }

  async update(input: UpdateInput): Promise<void> {
    const { id, ...changes } = input;
    await this.db
      .current()
      .update(jobsTable)
      .set(changes)
      .where(eq(jobsTable.id, id));
  }

  async releaseStale(input: ReleaseStaleInput): Promise<Job[]> {
    const reachedMaxAttempts = sql`${jobsTable.attempts} >= ${input.maxAttempts}`;
    const rows = await this.db
      .current()
      .update(jobsTable)
      .set({
        status: sql`case when ${reachedMaxAttempts} then ${JobStatus.FAILED}::job_status else ${JobStatus.PENDING}::job_status end`,
        lockedAt: null,
      })
      .where(
        and(
          eq(jobsTable.status, JobStatus.RUNNING),
          lt(jobsTable.lockedAt, input.lockedBefore),
        ),
      )
      .returning();
    return rows
      .filter((row) => row.status === JobStatus.FAILED)
      .map((row) => jobMapper.toEntity(row));
  }
}
