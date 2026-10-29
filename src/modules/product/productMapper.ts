import { AssetDto, Assetpersistence, AssetMapper } from '../../assetMapper';
import { Meta } from '../../meta';
import { MetaDto, MetaMapper, Metapersistence } from '../../metaMapper';
import { DeveloperDto, DeveloperMapper } from '../developer/developerMapper';
import { Developer } from '../developer/domain/developer';
import { FeatureDto, FeatureMapper } from '../feature/featureMapper';
import { GenreDto, GenreMapper } from '../genre/genreMapper';
import {
  OperatingSystemDto,
  OperatingSystemMapper,
} from '../operatingSystem/operatingSystemMapper';
import { PlatformDto, PlatformMapper } from '../platform/platformMapper';
import { PublisherDto, PublisherMapper } from '../publisher/publisherMapper';
import { Product } from './domain/product';
import { ProductLink } from './domain/productLink';
import { ProductMarkdown } from './domain/productMarkdown';
import { ProductPrice } from './domain/productPrice';
import { ProductRating } from './domain/productRating';
import { ProductRequirements } from './domain/productRequirements';
import { ProductStatus } from './domain/productStatus';
import { ProductTitle } from './domain/productTitle';
import { ProductDoc, ProductFullPopulatedDoc, ProductPopulatedDoc } from './model';

export interface ProductDto {
  cover: AssetDto;
  _id: string;
  videos: string[];
  status: 'draft' | 'published' | 'archived';
  title: string;
  price: number;
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date | null;
  link: string | null;
  originalPrice: number | null;
  markdown: string;
  meta: MetaDto;
  minimumRequirements: string;
  recommendedRequirements: string;
  slug: string;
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
  platform: PlatformDto;
}

export interface ProductDtoFull {
  _id: string;
  cover: AssetDto;
  images: AssetDto[];
  videos: string[];
  status: 'draft' | 'published' | 'archived';
  title: string;
  price: number;
  genres: GenreDto[];
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date | null;
  publisher: PublisherDto;
  platform: PlatformDto;
  developers: DeveloperDto[];
  features: FeatureDto[];
  link: string | null;
  originalPrice: number | null;
  os: OperatingSystemDto[];
  markdown: string;
  meta: MetaDto;
  minimumRequirements: string;
  recommendedRequirements: string;
  slug: string;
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

export class ProductMapper {
  public static toDomain(entity: ProductDoc): Product {
    const meta = Meta.reconstitute(entity.meta);
    const status = ProductStatus.reconstitute(entity.status);
    const title = ProductTitle.reconstitute(entity.title);
    const price = ProductPrice.reconstitute(entity.price);
    const markdown = ProductMarkdown.reconstitute(entity.markdown);
    const minimumRequirements = ProductRequirements.reconstitute(entity.minimumRequirements);
    const recommendedRequirements = ProductRequirements.reconstitute(
      entity.recommendedRequirements,
    );
    const rating = ProductRating.reconstitute(entity.rating);

    let link: ProductLink | null = null;
    if (entity.link) {
      link = ProductLink.reconstitute(entity.link);
    }

    const cover = AssetMapper.toDomain(entity.cover);

    const product = Product.reconstitute({
      allImages: AssetMapper.toDomainList(entity.allImages),
      images: AssetMapper.toDomainList(entity.images),
      _id: entity._id,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      cover,
      videos: entity.videos,
      genres: entity.genres,
      releaseDate: entity.releaseDate,
      publisher: entity.publisher,
      platform: entity.platform,
      developers: entity.developers,
      features: entity.features,
      os: entity.os,
      slug: entity.slug,
      keys: entity.keys,
      reviews: entity.reviews,
      discount: entity.discount,
      status,
      title,
      price,
      link,
      markdown,
      minimumRequirements,
      recommendedRequirements,
      rating,
      meta,
      originalPrice: null,
    });

    return product;
  }

  static toDomainList(entities: ProductDoc[]): Product[] {
    return entities.map((entity) => this.toDomain(entity));
  }

  static toDto(entity: ProductPopulatedDoc): ProductDto {
    return {
      _id: entity._id,
      videos: entity.videos,
      releaseDate: entity.releaseDate,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      meta: entity.meta,
      slug: entity.slug,
      reviews: entity.reviews,
      discount: entity.discount,
      status: entity.status,
      title: entity.title,
      price: entity.price,
      link: entity.link,
      markdown: entity.markdown,
      minimumRequirements: entity.minimumRequirements,
      recommendedRequirements: entity.recommendedRequirements,
      rating: {
        average: entity.rating.average,
        distribution: entity.rating.distribution,
      },
      originalPrice: null,
      platform: PlatformMapper.toDto(entity.platform),
      cover: AssetMapper.toDto(entity.cover),
    };
  }

  static toDtoList(entities: ProductPopulatedDoc[]): ProductDto[] {
    return entities.map((entity) => this.toDto(entity));
  }

  static toDtoFull(entity: ProductFullPopulatedDoc): ProductDtoFull {
    return {
      _id: entity._id,
      cover: AssetMapper.toDto(entity.cover),
      images: AssetMapper.toDtoList(entity.images),
      videos: entity.videos,
      genres: GenreMapper.toDtoList(entity.genres),
      releaseDate: entity.releaseDate,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      publisher: PublisherMapper.toDto(entity.publisher),
      platform: PlatformMapper.toDto(entity.platform),
      developers: DeveloperMapper.toDtoList(entity.developers),
      features: FeatureMapper.toDtoList(entity.features),
      os: OperatingSystemMapper.toDtoList(entity.os),
      meta: entity.meta,
      slug: entity.slug,
      reviews: entity.reviews,
      discount: entity.discount,
      status: entity.status,
      title: entity.title,
      price: entity.price,
      link: entity.link,
      markdown: entity.markdown,
      minimumRequirements: entity.minimumRequirements,
      recommendedRequirements: entity.recommendedRequirements,
      rating: {
        average: entity.rating.average,
        distribution: entity.rating.distribution,
      },
      originalPrice: null,
    };
  }

  static toDtoFullList(entities: ProductFullPopulatedDoc[]): ProductDto[] {
    return entities.map((entity) => this.toDtoFull(entity));
  }

  static toPersistence(entity: Product): ProductDoc {
    return {
      allImages: AssetMapper.topersistenceList(entity.allImages),
      images: AssetMapper.topersistenceList(entity.images),
      _id: entity._id,
      cover: AssetMapper.topersistence(entity.cover),
      videos: entity.videos,
      genres: entity.genres,
      releaseDate: entity.releaseDate,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      publisher: entity.publisher,
      platform: entity.platform,
      developers: entity.developers,
      features: entity.features,
      os: entity.os,
      meta: {
        description: entity.meta.description,
        keywords: entity.meta.keywords,
        title: entity.meta.title,
      },
      slug: entity.slug,
      keys: entity.keys,
      reviews: entity.reviews,
      discount: entity.discount,
      status: entity.status.value,
      title: entity.title.value,
      price: entity.price.value,
      link: entity.link?.value || null,
      markdown: entity.markdown.value,
      minimumRequirements: entity.minimumRequirements.value,
      recommendedRequirements: entity.recommendedRequirements.value,
      rating: {
        average: entity.rating.average,
        distribution: entity.rating.distribution,
      },
    };
  }

  static toPersistenceList(entities: Product[]): ProductDoc[] {
    return entities.map((entity) => this.toPersistence(entity));
  }

  // static domainToDto(entity: Product): ProductDto {
  //   return {
  //     _id: entity._id,
  //     cover: AssetMapper.domainToDto(entity.cover),
  //     images: AssetMapper.toDtoList(entity.selectedImages),
  //     videos: entity.videos,
  //     genres: entity.genres,
  //     releaseDate: entity.releaseDate,
  //     createdAt: entity.createdAt,
  //     updatedAt: entity.updatedAt,
  //     publisher: entity.publisher,
  //     platform: entity.platform,
  //     developers: entity.developers,
  //     features: entity.features,
  //     os: entity.os,
  //     meta: MetaMapper.domainToDto(entity.meta),
  //     slug: entity.slug,
  //     keys: entity.keys,
  //     reviews: entity.reviews,
  //     discount: entity.discount,
  //     status: entity.status.value,
  //     title: entity.title.value,
  //     price: entity.price.value,
  //     link: entity.link?.value || null,
  //     markdown: entity.markdown.value,
  //     minimumRequirements: entity.minimumRequirements.value,
  //     recommendedRequirements: entity.recommendedRequirements.value,
  //     rating: entity.rating,
  //     originalPrice: entity.originalPrice?.value || null,
  //   };
  // }
}
