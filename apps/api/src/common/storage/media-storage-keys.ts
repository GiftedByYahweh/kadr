export const MediaArea = {
  GALLERIES: 'galleries',
  PORTFOLIO: 'portfolio',
} as const;

export type MediaArea = (typeof MediaArea)[keyof typeof MediaArea];

const USERS_FOLDER = 'users';
const ORIGINAL_FILE_NAME = 'original';
const PREVIEW_FILE = 'preview.webp';

export const mediaStorageKeys = {
  areaPrefix(userId: string, area: MediaArea, areaId: string) {
    return `${USERS_FOLDER}/${userId}/${area}/${areaId}/`;
  },

  original(areaPrefix: string, mediaId: string, extension: string) {
    return `${areaPrefix}${mediaId}/${ORIGINAL_FILE_NAME}.${extension}`;
  },

  folder(originalKey: string) {
    const folderEnd = originalKey.lastIndexOf('/') + 1;
    return originalKey.slice(0, folderEnd);
  },

  preview(originalKey: string) {
    return `${mediaStorageKeys.folder(originalKey)}${PREVIEW_FILE}`;
  },
};
