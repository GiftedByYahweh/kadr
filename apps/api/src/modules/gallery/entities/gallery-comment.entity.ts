export interface GalleryComment {
  id: string;
  galleryMediaId: string;
  text: string;
  visitorIp: string | null;
  createdAt: Date;
}
