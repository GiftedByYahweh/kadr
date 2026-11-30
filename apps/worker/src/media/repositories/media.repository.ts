import type { MediaStatus } from '@kadr/shared';
import type { Media } from '../entities/media.entity.ts';

export interface FindByIdInput {
  id: string;
}

export interface UpdateInput {
  id: string;
  status?: MediaStatus;
  previewKey?: string;
  width?: number;
  height?: number;
}

export interface MediaRepository {
  findById(input: FindByIdInput): Promise<Media | null>;
  update(input: UpdateInput): Promise<void>;
}
