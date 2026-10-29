import { AssetDoc } from '../../asset';
import { MetaDoc } from '../../meta';
import { DeveloperDoc } from '../developer/model';
import { FeatureDoc } from '../feature/model';
import { GenreDoc } from '../genre/model';
import { OperatingSystemDoc } from '../operatingSystem/model';
import { PlatformDoc } from '../platform/model';
import { PublisherDoc } from '../publisher/model';

type Status = 'draft' | 'published' | 'archived';

export interface ProductDoc {
  _id: string;
  cover: AssetDoc;
  allImages: AssetDoc[];
  images: AssetDoc[];
  videos: string[];
  status: Status;
  title: string;
  price: number;
  genres: string[];
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date | null;
  publisher: string;
  platform: string;
  developers: string[];
  features: string[];
  link: string | null;
  os: string[];
  markdown: string;
  meta: MetaDoc;
  minimumRequirements: string;
  recommendedRequirements: string;
  slug: string;
  keys: string[];
  rating: {
    average: number;
    distribution: {
      1: number;
      2: number;
      3: number;
      4: number;
      5: number;
    };
  };
  reviews: string[];
  discount: string | null;
}

export interface ProductFullPopulatedDoc
  extends Omit<ProductDoc, 'genres' | 'publisher' | 'platform' | 'developers' | 'os' | 'features'> {
  genres: GenreDoc[];
  publisher: PublisherDoc;
  platform: PlatformDoc;
  developers: DeveloperDoc[];
  os: OperatingSystemDoc[];
  features: FeatureDoc[];
}

export interface ProductPopulatedDoc extends Omit<ProductDoc, 'platform'> {
  platform: PlatformDoc;
}
