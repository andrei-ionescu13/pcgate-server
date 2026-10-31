import type { Request, Response, Express } from 'express';
import { Readable } from 'stream';

export interface ChangeUserAvatarRequestDto {
  userId: string;
  file: Express.Multer.File;
}
