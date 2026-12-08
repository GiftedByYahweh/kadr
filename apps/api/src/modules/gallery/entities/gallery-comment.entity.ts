export interface GalleryComment {
  id: string;
  mediaId: string;
  text: string;
  visitorIp: string | null;
  createdAt: Date;
}
