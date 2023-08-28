import cloudinary, { UploadApiResponse } from 'cloudinary';
import streamifier from 'streamifier';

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
  ): Promise<UploadApiResponse | undefined> =>
    new Promise((resolve, reject) => {
      const cld_upload_stream = cloudinary.v2.uploader.upload_stream(
        { folder },
        (error, result) => {
          if (error) {
            reject(error);
          }

          resolve(result);
        },
      );

      streamifier.createReadStream(file.buffer).pipe(cld_upload_stream);
    }),
  delete: (publicId) => cloudinary.v2.uploader.destroy(publicId),
  upload: (url, folder = undefined) => cloudinary.v2.uploader.upload(url, { folder }),
};
