import type { JobStatus, JobType, MediaPreviewJobPayload } from '@kadr/shared';

export interface NewJob {
  id: string;
  type: JobType;
  payload: MediaPreviewJobPayload;
  status: JobStatus;
}

export interface CreateManyInput {
  items: NewJob[];
}

export interface JobRepository {
  createMany(input: CreateManyInput): Promise<void>;
}
