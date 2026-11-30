import type { jobsTable } from '@kadr/db';
import type { Job } from '../entities/job.entity.ts';

type JobRow = typeof jobsTable.$inferSelect;

export const jobMapper = {
  toEntity(row: JobRow): Job {
    return {
      id: row.id,
      type: row.type,
      payload: row.payload,
      attempts: row.attempts,
    };
  },
};
