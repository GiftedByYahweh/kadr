export interface PreviewImage {
  data: Uint8Array;
  width: number;
  height: number;
  contentType: string;
}

export interface ImageProcessor {
  toPreview(original: Uint8Array): Promise<PreviewImage>;
}
