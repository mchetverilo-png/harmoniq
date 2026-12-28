import type { Photo } from './photo.js';

export type PhotoFolder = 'avatars' | 'articles';

export abstract class PhotoStorage {
  /** Зберігає фото і повертає його адресу. */
  abstract save(photo: Photo, folder: PhotoFolder): Promise<string>;

  /** Видаляє фото, якщо воно лежить у цьому сховищі. */
  abstract remove(url: string): Promise<void>;

  /** Зберігає фото, а якщо запис у базу не вдався, прибирає його. */
  async saveWith<T>(
    photo: Photo,
    folder: PhotoFolder,
    write: (url: string) => Promise<T>,
  ) {
    const url = await this.save(photo, folder);
    try {
      return await write(url);
    } catch (error) {
      await this.remove(url);
      throw error;
    }
  }
}
