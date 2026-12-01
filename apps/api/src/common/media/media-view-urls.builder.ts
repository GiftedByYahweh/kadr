import { MediaStatus } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { mediaStorageKeys } from '@common/storage/media-storage-keys.ts';
import type { Media } from './entities/media.entity.ts';

type ViewSource = Pick<Media, 'status' | 'storageKey'>;

export interface MediaViewUrls {
  previewUrl: string | null;
  originalUrl: string | null;
}

export const mediaViewUrlsBuilder = {
  async build(
    fileStorage: FileStorage,
    media: Media[],
  ): Promise<Map<string, MediaViewUrls>> {
    const entries = await Promise.all(
      media.map(async (item) => {
        const urls = await mediaViewUrlsBuilder.resolve(fileStorage, item);
        return [item.id, urls] as const;
      }),
    );
    return new Map(entries);
  },

  async resolve(
    fileStorage: FileStorage,
    media: ViewSource,
  ): Promise<MediaViewUrls> {
    if (media.status === MediaStatus.UPLOADING) {
      return { previewUrl: null, originalUrl: null };
    }
    const [previewUrl, originalUrl] = await Promise.all([
      mediaViewUrlsBuilder.signPreview(fileStorage, media),
      mediaViewUrlsBuilder.sign(fileStorage, media.storageKey),
    ]);
    return { previewUrl, originalUrl };
  },

  async signPreview(
    fileStorage: FileStorage,
    media: ViewSource | null,
  ): Promise<string | null> {
    if (media === null) return null;
    const key = mediaViewUrlsBuilder.previewKey(media);
    if (key === null) return null;
    return mediaViewUrlsBuilder.sign(fileStorage, key);
  },

  sign(fileStorage: FileStorage, key: string): Promise<string> {
    return fileStorage.presignDownload({ key, downloadFileName: null });
  },

  previewKey(media: ViewSource): string | null {
    if (media.status === MediaStatus.UPLOADING) return null;
    if (media.status === MediaStatus.READY) {
      return mediaStorageKeys.preview(media.storageKey);
    }
    return media.storageKey;
  },
};
