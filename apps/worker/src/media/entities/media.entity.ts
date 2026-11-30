import type { MediaStatus } from '@kadr/shared';

export interface Media {
  id: string;
  storageKey: string;
  status: MediaStatus;
}
