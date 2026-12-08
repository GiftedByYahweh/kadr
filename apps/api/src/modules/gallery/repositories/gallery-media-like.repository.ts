export interface ToggleLikeInput {
    mediaId: string;
}
export interface FindLikedMediaIdsInput {
  mediaIds: string[];
}

export interface GalleryMediaLikeRepository {
    exists(input:ToggleLikeInput): Promise<boolean>;
    create(input:ToggleLikeInput): Promise<void>;
    delete(input:ToggleLikeInput): Promise<void>;
    findLikedMediaIds(input: FindLikedMediaIdsInput): Promise<string[]>;
}