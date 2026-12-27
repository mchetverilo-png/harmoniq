import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { BlobPhotoStorage } from './blob-photo-storage.js';
import { DiskPhotoStorage } from './disk-photo-storage.js';
import { PhotoStorage } from './photo-storage.js';

@Global()
@Module({
  providers: [
    {
      provide: PhotoStorage,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const token = config.get('BLOB_READ_WRITE_TOKEN', { infer: true });
        return token ? new BlobPhotoStorage(token) : new DiskPhotoStorage();
      },
    },
  ],
  exports: [PhotoStorage],
})
export class PhotosModule {}
