export const galleryService = {
  shareUrl(galleryUrl: string, shareToken: string): string {
    return `${galleryUrl}/${shareToken}`;
  },
};
