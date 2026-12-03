import { type DbProvider, jobsTable } from '@kadr/db';
import type { CreateManyInput, JobRepository } from './job.repository.ts';

export class DrizzleJobRepository implements JobRepository {
  constructor(private readonly db: DbProvider) {}

  async createMany(input: CreateManyInput): Promise<void> {
    await this.db.current().insert(jobsTable).values(input.items);
  }
}
