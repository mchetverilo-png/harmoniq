import {
  applyDecorators,
  BadRequestException,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import type { PipeTransform } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes } from '@nestjs/swagger';
import { readPhoto } from './photo.js';
import type { Photo } from './photo.js';

const MAX_SIZE = 1024 * 1024;

class PhotoPipe implements PipeTransform {
  constructor(
    private readonly field: string,
    private readonly required: boolean,
  ) {}

  transform(file?: Express.Multer.File): Photo | undefined {
    if (!file) {
      if (this.required) this.fail('Add a photo');
      return undefined;
    }
    if (file.size > MAX_SIZE) this.fail('The photo must be at most 1 MB');
    return readPhoto(file.buffer) ?? this.fail('Use a JPEG, PNG or WebP photo');
  }

  private fail(message: string): never {
    throw new BadRequestException({
      message,
      errors: { [this.field]: message },
    });
  }
}

/** Приймає форму з одним файлом. */
export const PhotoForm = (field: string) =>
  applyDecorators(
    ApiConsumes('multipart/form-data'),
    UseInterceptors(
      FileInterceptor(field, {
        // 1 МБ перевіряє PhotoPipe, а це запобіжник для пам'яті сервера
        limits: { fileSize: 5 * MAX_SIZE, files: 1 },
      }),
    ),
  );

/** Перевірене фото з форми. */
export const UploadedPhoto = (field: string, { required = false } = {}) =>
  UploadedFile(new PhotoPipe(field, required));
