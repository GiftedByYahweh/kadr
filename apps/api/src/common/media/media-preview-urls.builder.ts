import { MediaStatus } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { mediaStorageKeys } from '@common/storage/media-storage-keys.ts';
import type { Media } from './entities/media.entity.ts';

type PreviewSource = Pick<Media, 'status' | 'storageKey'>;

export const mediaPreviewUrlsBuilder = {
  async build(
    fileStorage: FileStorage,
    media: Media[],
  ): Promise<Map<string, string | null>> {
    const entries = await Promise.all(
      media.map(async (item) => {
        const url = await mediaPreviewUrlsBuilder.sign(fileStorage, item);
        return [item.id, url] as const;
      }),
    );
    return new Map(entries);
  },

  async sign(
    fileStorage: FileStorage,
    media: PreviewSource | null,
  ): Promise<string | null> {
    if (media === null) return null;
    const key = mediaPreviewUrlsBuilder.previewKey(media);
    if (key === null) return null;
    return fileStorage.presignDownload({ key, downloadFileName: null });
  },

  previewKey(media: PreviewSource): string | null {
    if (media.status === MediaStatus.UPLOADING) return null;
    if (media.status === MediaStatus.READY) {
      return mediaStorageKeys.preview(media.storageKey);
    }
    return media.storageKey;
  },
};
