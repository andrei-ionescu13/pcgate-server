import { v2 as cloudinary, UploadApiErrorResponse } from 'cloudinary';
import streamifier from 'streamifier';
import { Asset } from './asset';
import { Result } from './result';
import { DomainValidationError } from './modules/blog/article/domain/status';
import { AssetUploader } from './assetUploader';
import { Express } from 'express';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export class CloudinaryUploader implements AssetUploader {
  async uploadFile(
    file: Express.Multer.File,
    folder: string | undefined = undefined,
  ): Promise<Result<Asset, DomainValidationError>> {
    const uploadResult: Result<Asset, DomainValidationError | UploadApiErrorResponse> =
      await new Promise((resolve, reject) => {
        cloudinary.uploader
          .upload_stream({ folder }, (error, result) => {
            if (error) {
              return reject(Result.fail(error));
            }
            const assetOrError = Asset.create({
              publicId: result.public_id,
              createdAt: result.created_at,
              secureUrl: result.secure_url,
              originalFilename: result.original_filename,
              resourceType: result.resource_type,
              format: result.format,
              height: result.height,
              url: result.url,
              width: result.width,
            });

            if (assetOrError.isErr()) {
              resolve(Result.fail(new DomainValidationError(assetOrError.error.message)));
            }

            const asset = assetOrError.value;
            resolve(Result.ok(asset));
          })
          .end(file.buffer);
      });

    return uploadResult;
  }
  // async uploadFile(
  //   file,
  //   folder: string | undefined = undefined,
  // ): Promise<Result<Asset, DomainValidationError>> {
  //   return new Promise((resolve, reject) => {
  //     const cld_upload_stream = cloudinary.uploader.upload_stream({ folder }, (error, result) => {
  //       if (error) {
  //         reject(Result.fail(error));
  //       }

  //       const assetOrError = Asset.create({
  //         publicId: result.public_id,
  //         createdAt: result.created_at,
  //         secureUrl: result.secure_url,
  //         originalFilename: result.original_filename,
  //         resourceType: result.resource_type,
  //         format: result.format,
  //         height: result.height,
  //         url: result.url,
  //         width: result.width,
  //       });

  //       if (assetOrError.isErr()) {
  //         resolve(Result.fail(new DomainValidationError(assetOrError.error.message)));
  //       }

  //       const asset = assetOrError.value;
  //       resolve(Result.ok(asset));
  //     });

  //     streamifier.createReadStream(file.buffer).pipe(cld_upload_stream);
  //   });
  // }

  delete(publicId: string) {
    return cloudinary.uploader.destroy(publicId);
  }

  async upload(url: string, folder = undefined) {
    const result = await cloudinary.uploader.upload(url, { folder });

    const assetOrError = Asset.create({
      publicId: result.public_id,
      createdAt: result.created_at,
      secureUrl: result.secure_url,
      originalFilename: result.original_filename,
      resourceType: result.resource_type,
      format: result.format,
      height: result.height,
      url: result.url,
      width: result.width,
    });

    return assetOrError;
  }
}
