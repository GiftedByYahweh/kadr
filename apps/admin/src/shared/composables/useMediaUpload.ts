import { computed, reactive, readonly, ref } from 'vue';
import {
  chunk,
  isUploadFinished,
  UPLOAD_BATCH_SIZE,
  UPLOAD_CONCURRENCY,
  uploadFileError,
  UploadStatus,
  uploadSummary,
  type UploadDestination,
  type UploadItem,
} from '@/shared/domain/media-upload.ts';
import { uploadToStorage } from '@/shared/services/storage-upload.ts';

interface PendingFile {
  file: File;
  item: UploadItem;
}

interface UploadTask extends PendingFile {
  destination: UploadDestination;
  mediaId: string;
  uploadUrl: string;
}

const items = ref<UploadItem[]>([]);
const queue: UploadTask[] = [];
const touched = new Set<UploadDestination>();
let running = 0;

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function fail(item: UploadItem, message: string): void {
  item.status = UploadStatus.FAILED;
  item.error = message;
}

function addItem(file: File): UploadItem {
  const item = reactive<UploadItem>({
    key: crypto.randomUUID(),
    name: file.name,
    size: file.size,
    loaded: 0,
    status: UploadStatus.QUEUED,
    error: null,
  });
  items.value.push(item);
  return item;
}

async function runTask(task: UploadTask): Promise<void> {
  task.item.status = UploadStatus.UPLOADING;
  try {
    await uploadToStorage({
      url: task.uploadUrl,
      file: task.file,
      onProgress: (loaded) => {
        task.item.loaded = loaded;
      },
    });
    await task.destination.confirm([task.mediaId]);
    task.item.loaded = task.item.size;
    task.item.status = UploadStatus.DONE;
  } catch (err: unknown) {
    fail(task.item, errorMessage(err));
  }
}

function notifyDrained(): void {
  for (const destination of touched) destination.onUploaded();
  touched.clear();
}

function pump(): void {
  while (running < UPLOAD_CONCURRENCY && queue.length > 0) {
    const task = queue.shift();
    if (!task) return;
    running += 1;
    touched.add(task.destination);
    void runTask(task).finally(() => {
      running -= 1;
      if (running === 0 && queue.length === 0) notifyDrained();
      pump();
    });
  }
}

async function startBatch(
  destination: UploadDestination,
  batch: PendingFile[],
) {
  try {
    const targets = await destination.start(
      batch.map(({ file }) => ({
        name: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      })),
    );
    batch.forEach((pending, index) => {
      const target = targets[index];
      if (!target) return;
      queue.push({
        file: pending.file,
        item: pending.item,
        destination,
        mediaId: target.mediaId,
        uploadUrl: target.uploadUrl,
      });
    });
    destination.onUploaded();
    pump();
  } catch (err: unknown) {
    const message = errorMessage(err);
    for (const pending of batch) fail(pending.item, message);
  }
}

async function enqueue(
  destination: UploadDestination,
  files: File[],
): Promise<void> {
  const valid: PendingFile[] = [];
  for (const file of files) {
    const item = addItem(file);
    const error = uploadFileError(file);
    if (error === null) valid.push({ file, item });
    else fail(item, error);
  }
  for (const batch of chunk(valid, UPLOAD_BATCH_SIZE)) {
    await startBatch(destination, batch);
  }
}

function clear(): void {
  const isActive = items.value.some((item) => !isUploadFinished(item));
  if (!isActive) items.value = [];
}

export function useMediaUpload() {
  const summary = computed(() => uploadSummary(items.value));

  return {
    items: readonly(items),
    summary,
    enqueue,
    clear,
  };
}
