import { MediaStatus, type AdminGalleryMediaDto } from '@kadr/shared';

export const MediaAction = {
  SET_COVER: 'set-cover',
  COPY_NAME: 'copy-name',
  DOWNLOAD: 'download',
  DELETE: 'delete',
} as const;

export type MediaAction = (typeof MediaAction)[keyof typeof MediaAction];

export interface MediaActionItem {
  value: MediaAction;
  label: string;
  danger: boolean;
  separated: boolean;
}

const SET_COVER_ITEM: MediaActionItem = {
  value: MediaAction.SET_COVER,
  label: 'Зробити обкладинкою',
  danger: false,
  separated: false,
};

const COPY_NAME_ITEM: MediaActionItem = {
  value: MediaAction.COPY_NAME,
  label: 'Скопіювати назву',
  danger: false,
  separated: false,
};

const DOWNLOAD_ITEM: MediaActionItem = {
  value: MediaAction.DOWNLOAD,
  label: 'Завантажити оригінал',
  danger: false,
  separated: false,
};

const DELETE_ITEM: MediaActionItem = {
  value: MediaAction.DELETE,
  label: 'Видалити',
  danger: true,
  separated: true,
};

export function mediaActions(media: AdminGalleryMediaDto): MediaActionItem[] {
  if (media.status === MediaStatus.UPLOADING) {
    return [COPY_NAME_ITEM, DELETE_ITEM];
  }
  const items: MediaActionItem[] = [];
  if (!media.isCover) items.push(SET_COVER_ITEM);
  items.push(COPY_NAME_ITEM, DOWNLOAD_ITEM, DELETE_ITEM);
  return items;
}
