import { type DbProvider, jobsTable } from '@kadr/db';
import type { CreateJobData, JobRepository } from './job.repository.ts';

export class DrizzleJobRepository implements JobRepository {
  constructor(private readonly db: DbProvider) {}

  async createMany(data: CreateJobData[]): Promise<void> {
    await this.db.current().insert(jobsTable).values(data);
  }
}
