import type { MediaStatus } from '@kadr/shared';

export interface CreateMediaData {
  id: string;
  userId: string;
  originalName: string;
  storageKey: string;
  status: MediaStatus;
  contentType: string;
  sizeBytes: number;
}

export interface UpdateMediaStatusFromInput {
  ids: string[];
  from: MediaStatus;
  to: MediaStatus;
}

export interface MediaRepository {
  countByUserAndStatus(userId: string, status: MediaStatus): Promise<number>;
  createMany(data: CreateMediaData[]): Promise<void>;
  updateStatusFrom(input: UpdateMediaStatusFromInput): Promise<string[]>;
  deleteMany(ids: string[]): Promise<void>;
}
