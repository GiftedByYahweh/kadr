import type { Media } from '@common/media/entities/media.entity.ts';
import type { FileStorage } from '@kadr/storage';

export const mediaViewUrlsBuilder = {
  async build( 
    fileStorage: FileStorage, 
    mediaList: Media[]
  ): Promise<Map<string, string>> { 
    const urls = new Map<string, string>();
  
    await Promise.all(
      mediaList.map(async (media) => {
        const url = await fileStorage.presignDownload({
          key: media.storageKey,
          downloadFileName: media.originalName, 
        });
        
        urls.set(media.id, url);
      })
    );
    
    return urls;
  }
};