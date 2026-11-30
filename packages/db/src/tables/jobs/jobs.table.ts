import { JobStatus, JobType } from '@kadr/shared';
import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { pgEnumValues } from '../../pg-enum-values.ts';

export const jobTypeEnum = pgEnum('job_type', pgEnumValues(JobType));
export const jobStatusEnum = pgEnum('job_status', pgEnumValues(JobStatus));

export const jobsTable = pgTable(
  'jobs',
  {
    id: uuid('id').primaryKey(),
    type: jobTypeEnum('type').notNull(),
    payload: jsonb('payload').notNull(),
    status: jobStatusEnum('status').notNull(),
    attempts: integer('attempts').notNull().default(0),
    runAfter: timestamp('run_after', { withTimezone: true })
      .notNull()
      .defaultNow(),
    lastError: text('last_error'),
    lockedAt: timestamp('locked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('jobs_status_run_after_idx').on(table.status, table.runAfter),
  ],
);
