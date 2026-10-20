import { AssetDoc } from '../../../asset';
import { MetaDoc } from '../../../Meta';

type Status = 'draft' | 'published' | 'archived';

export interface ArticleDoc {
  _id: string;
  title: string;
  description: string;
  slug: string;
  status: Status;
  category: any;
  markdown: string;
  cover: AssetDoc;
  meta: MetaDoc;
  createdAt: Date;
  updatedAt: Date;
  tags: any;
}
