import { AssetDoc } from '../../asset';
import { MetaDoc } from '../../meta';

export interface CollectionDoc {
  cover: AssetDoc;
  title: string;
  description: string;
  slug: string;
  startDate: Date;
  endDate: Date | null;
  meta: MetaDoc;
  createdAt: Date;
  updatedAt: Date | null;
  products: string[];
  isDeal: boolean;
  _id: string;
}
