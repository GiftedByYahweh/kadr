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

export interface MediaRepository {
  countByUserAndStatus(userId: string, status: MediaStatus): Promise<number>;
  createMany(data: CreateMediaData[]): Promise<void>;
  updateStatus(ids: string[], status: MediaStatus): Promise<void>;
  deleteMany(ids: string[]): Promise<void>;
}
