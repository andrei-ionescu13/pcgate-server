import { ProductReviewDoc, ReviewDoc, UserReviewDoc } from './model';
import { Review } from './domain/review';
import { ReviewContent } from './domain/reviewContent';
import { ReviewRating } from './domain/reviewRating';
import { ReviewStatus } from './domain/reviewStatus';
import { UserDto } from '../user/userMapper';
import { AssetMapper } from '../../assetMapper';
import { ProductDto, ProductMapper } from '../product/productMapper';

type Status = 'published' | 'unpublished' | 'flagged';

export interface ReviewDto {
  user: string;
  product: string;
  rating: number;
  content: string;
  createdAt: Date;
  status: Status;
  _id: string;
}

export interface ProductReviewDto {
  user: Pick<UserDto, '_id' | 'avatar'>;
  product: string;
  rating: number;
  content: string;
  createdAt: Date;
  _id: string;
}

export interface UserReviewDto {
  user: string;
  product: ProductDto;
  rating: number;
  content: string;
  createdAt: Date;
  _id: string;
}

export class ReviewMapper {
  static toDomain(entity: ReviewDoc): Review {
    const content = ReviewContent.reconstitute(entity.content);
    const rating = ReviewRating.reconstitute(entity.rating);
    const status = ReviewStatus.reconstitute(entity.status);
    const review = Review.reconstitute({
      user: entity.user,
      product: entity.product,
      createdAt: entity.createdAt,
      _id: entity._id,
      updatedAt: entity.updatedAt,
      content: content,
      rating: rating,
      status: status,
    });

    return review;
  }

  static toDomainList(docs: ReviewDoc[]): Review[] {
    return docs.map((entity) => this.toDomain(entity));
  }

  static toDto(entity: ReviewDoc): ReviewDto {
    return {
      user: entity.user,
      product: entity.product,
      rating: entity.rating,
      content: entity.content,
      createdAt: entity.createdAt,
      _id: entity._id,
      status: entity.status,
    };
  }

  static toDtoList(entities: ReviewDoc[]): ReviewDto[] {
    return entities.map((entity) => this.toDto(entity));
  }

  static toProductReviewDto(entity: ProductReviewDoc): ProductReviewDto {
    return {
      user: {
        _id: entity.user._id,
        avatar: AssetMapper.toDto(entity.user.avatar),
      },
      product: entity.product,
      rating: entity.rating,
      content: entity.content,
      createdAt: entity.createdAt,
      _id: entity._id,
    };
  }

  static toProductReviewDtoList(entities: ProductReviewDoc[]): ProductReviewDto[] {
    return entities.map((entity) => this.toProductReviewDto(entity));
  }

  static toUserReviewDto(entity: UserReviewDoc): UserReviewDto {
    return {
      user: entity.user,
      product: ProductMapper.toDto(entity.product),
      rating: entity.rating,
      content: entity.content,
      createdAt: entity.createdAt,
      _id: entity._id,
    };
  }

  static toUserReviewDtoList(entities: UserReviewDoc[]): UserReviewDto[] {
    return entities.map((entity) => this.toUserReviewDto(entity));
  }

  static toPersistence(entity: Review): ReviewDoc {
    return {
      user: entity.user,
      product: entity.product,
      rating: entity.rating.value,
      content: entity.content.value,
      createdAt: entity.createdAt,
      status: entity.status.value,
      _id: entity._id,
      updatedAt: entity.updatedAt,
    };
  }
}
