import type { Photo } from './photo.js';

export type PhotoFolder = 'avatars' | 'articles';

export abstract class PhotoStorage {
  /** Зберігає фото і повертає його адресу. */
  abstract save(photo: Photo, folder: PhotoFolder): Promise<string>;

  /** Видаляє фото, якщо воно лежить у цьому сховищі. */
  abstract remove(url: string): Promise<void>;
}
