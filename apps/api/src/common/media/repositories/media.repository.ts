import type { MediaStatus } from '@kadr/shared';

export interface NewMedia {
  id: string;
  userId: string;
  originalName: string;
  storageKey: string;
  status: MediaStatus;
  contentType: string;
  sizeBytes: number;
}

export interface CountByUserAndStatusInput {
  userId: string;
  status: MediaStatus;
}

export interface UpdateStatusFromInput {
  ids: string[];
  from: MediaStatus;
  to: MediaStatus;
}

export interface CreateManyInput {
  items: NewMedia[];
}

export interface DeleteManyInput {
  ids: string[];
}

export interface MediaRepository {
  countByUserAndStatus(input: CountByUserAndStatusInput): Promise<number>;
  createMany(input: CreateManyInput): Promise<void>;
  updateStatusFrom(input: UpdateStatusFromInput): Promise<string[]>;
  deleteMany(input: DeleteManyInput): Promise<void>;
}
