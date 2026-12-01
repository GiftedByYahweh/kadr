import {
  IMAGE_CONTENT_TYPES,
  IMAGE_MAX_SIZE_BYTES,
  MEDIA_UPLOAD_BATCH_MAX,
} from '@kadr/shared';

export const UPLOAD_CONCURRENCY = 3;
export const UPLOAD_BATCH_SIZE = MEDIA_UPLOAD_BATCH_MAX;

const BYTES_IN_MEGABYTE = 1024 * 1024;
const IMAGE_MAX_SIZE_MB = IMAGE_MAX_SIZE_BYTES / BYTES_IN_MEGABYTE;

export const UploadStatus = {
  QUEUED: 'queued',
  UPLOADING: 'uploading',
  DONE: 'done',
  FAILED: 'failed',
} as const;

export type UploadStatus = (typeof UploadStatus)[keyof typeof UploadStatus];

export interface UploadItem {
  key: string;
  name: string;
  size: number;
  loaded: number;
  status: UploadStatus;
  error: string | null;
}

export interface UploadFileInfo {
  name: string;
  contentType: string;
  sizeBytes: number;
}

export interface UploadTarget {
  mediaId: string;
  uploadUrl: string;
}

export interface UploadDestination {
  start(files: UploadFileInfo[]): Promise<UploadTarget[]>;
  confirm(mediaIds: string[]): Promise<void>;
  onUploaded(): void;
}

export interface UploadFileMeta {
  type: string;
  size: number;
}

const SUPPORTED_TYPES: readonly string[] = IMAGE_CONTENT_TYPES;

export function uploadFileError(file: UploadFileMeta): string | null {
  if (!SUPPORTED_TYPES.includes(file.type)) {
    return 'Формат не підтримується, лише JPEG, PNG або WebP';
  }
  if (file.size > IMAGE_MAX_SIZE_BYTES) {
    return `Файл завеликий, максимум ${String(IMAGE_MAX_SIZE_MB)} МБ`;
  }
  return null;
}

export function isUploadFinished(item: UploadItem): boolean {
  return (
    item.status === UploadStatus.DONE || item.status === UploadStatus.FAILED
  );
}

const PERCENT = 100;

export interface UploadSummary {
  done: number;
  total: number;
  percent: number;
  isFinished: boolean;
}

export function uploadPercent(item: UploadItem): number {
  if (item.size === 0) return PERCENT;
  return Math.round((item.loaded / item.size) * PERCENT);
}

export function uploadSummary(items: readonly UploadItem[]): UploadSummary {
  let done = 0;
  let loaded = 0;
  let size = 0;
  for (const item of items) {
    if (item.status === UploadStatus.DONE) done += 1;
    if (item.status === UploadStatus.FAILED) continue;
    loaded += item.loaded;
    size += item.size;
  }
  const percent = size === 0 ? PERCENT : Math.round((loaded / size) * PERCENT);
  const isFinished = items.every(isUploadFinished);
  return { done, total: items.length, percent, isFinished };
}

export function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    chunks.push(items.slice(start, start + size));
  }
  return chunks;
}
