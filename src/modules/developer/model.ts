import { AssetDoc } from '../../asset';

export interface DeveloperDoc {
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date | null;
  _id: string;
  logo: AssetDoc;
}
