import type { JobStatus, JobType, MediaPreviewJobPayload } from '@kadr/shared';

export interface CreateJobData {
  id: string;
  type: JobType;
  payload: MediaPreviewJobPayload;
  status: JobStatus;
}

export interface JobRepository {
  createMany(data: CreateJobData[]): Promise<void>;
}
