import type { MediaStatus } from '@kadr/shared';

export interface Media {
  id: string;
  userId: string;
  originalName: string;
  storageKey: string;
  previewKey: string | null;
  status: MediaStatus;
  contentType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  takenAt: Date | null;
  createdAt: Date;
}
