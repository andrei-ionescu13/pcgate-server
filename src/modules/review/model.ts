import { ProductDoc, ProductPopulatedDoc } from '../product/model';
import { UserDoc } from '../user/model';

type Status = 'published' | 'unpublished' | 'flagged';

export interface ReviewDoc {
  user: string;
  product: string;
  rating: number;
  content: string;
  createdAt: Date;
  status: Status;
  _id: string;
  updatedAt: Date | null;
}

export interface ProductReviewDoc {
  user: UserDoc;
  product: string;
  rating: number;
  content: string;
  createdAt: Date;
  status: Status;
  _id: string;
  updatedAt: Date | null;
}

export interface UserReviewDoc {
  user: string;
  product: ProductPopulatedDoc;
  rating: number;
  content: string;
  createdAt: Date;
  status: Status;
  _id: string;
  updatedAt: Date | null;
}
