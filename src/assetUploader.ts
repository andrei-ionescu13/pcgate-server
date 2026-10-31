import { Asset } from './asset';
import { DomainValidationError } from './modules/blog/article/domain/status';
import { Result } from './result';

export interface AssetUploader {
  uploadFile: (
    file: Express.Multer.File,
    folder?: string,
  ) => Promise<Result<Asset, DomainValidationError>>;
  delete: (publicId: string) => Promise<any>;
  upload: (url: string, folder?: string) => Promise<Result<Asset, DomainValidationError>>;
}
