import type { JobType } from '@kadr/shared';

export interface Job {
  id: string;
  type: JobType;
  payload: unknown;
  attempts: number;
}
