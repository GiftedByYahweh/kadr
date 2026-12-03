const SUCCESS_STATUS_MIN = 200;
const SUCCESS_STATUS_MAX = 299;
const UPLOAD_FAILED_MESSAGE = 'Не вдалося завантажити файл';

export interface StorageUploadInput {
  url: string;
  file: File;
  onProgress: (loadedBytes: number) => void;
}

export function uploadToStorage(input: StorageUploadInput): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', input.url);
    request.setRequestHeader('Content-Type', input.file.type);
    request.upload.addEventListener('progress', (event) => {
      input.onProgress(event.loaded);
    });
    request.addEventListener('load', () => {
      const isSuccess =
        request.status >= SUCCESS_STATUS_MIN &&
        request.status <= SUCCESS_STATUS_MAX;
      if (isSuccess) resolve();
      else reject(new Error(UPLOAD_FAILED_MESSAGE));
    });
    request.addEventListener('error', () => {
      reject(new Error(UPLOAD_FAILED_MESSAGE));
    });
    request.send(input.file);
  });
}
