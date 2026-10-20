import cloudinary, { UploadApiResponse } from 'cloudinary';
import streamifier from 'streamifier';
import { Asset } from './asset';
import { Result } from './result';
import { DomainValidationError } from './modules/blog/article/domain/status';

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const uploader = {
  uploadFile: (
    file,
    folder: string | undefined = undefined,
  ): Promise<Result<Asset, DomainValidationError>> =>
    new Promise((resolve, reject) => {
      const cld_upload_stream = cloudinary.v2.uploader.upload_stream(
        { folder },
        (error, result) => {
          if (error) {
            reject(Result.fail(error));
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
        },
      );

      streamifier.createReadStream(file.buffer).pipe(cld_upload_stream);
    }),
  delete: (publicId) => cloudinary.v2.uploader.destroy(publicId),
  upload: (url, folder = undefined) => cloudinary.v2.uploader.upload(url, { folder }),
};
