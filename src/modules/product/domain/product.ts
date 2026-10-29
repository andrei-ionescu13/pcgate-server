import * as z from 'zod';
import { DomainValidationError } from '../../blog/article/domain/status';
import { zodDomainValidationError } from '../../../zodErrors';
import { v7 as uuid7 } from 'uuid';
import { ProductLink } from './productLink';
import { ProductMarkdown } from './productMarkdown';
import { ProductPrice } from './productPrice';
import { ProductRating } from './productRating';
import { ProductRequirements } from './productRequirements';
import { ProductStatus } from './productStatus';
import { ProductTitle } from './productTitle';
import { Asset } from '../../../asset';
import { Meta } from '../../../meta';
import { Result } from '../../../result';
import { Discount } from '../../discount/domain/discount';
import { Price } from '../../orders/domain/price';

interface ProductProps {
  _id: string;
  cover: Asset;
  videos: string[];
  status: ProductStatus;
  title: ProductTitle;
  price: ProductPrice;
  originalPrice: ProductPrice | null;
  genres: string[];
  releaseDate: Date;
  createdAt: Date;
  updatedAt: Date | null;
  publisher: string;
  platform: string;
  developers: string[];
  features: string[];
  link: ProductLink | null;
  os: string[];
  markdown: ProductMarkdown;
  meta: Meta;
  minimumRequirements: ProductRequirements;
  recommendedRequirements: ProductRequirements;
  slug: string;
  keys: string[];
  rating: ProductRating;
  reviews: string[];
  discount: string | null;
  images: Asset[];
  allImages: Asset[];
}

export interface ProductCreateProps
  extends Omit<
    ProductProps,
    'createdAt' | 'updatedAt' | 'slug' | '_id' | 'keys' | 'reviews' | 'discount'
  > {
  slug?: string;
}

export class Product {
  constructor(private props: ProductProps) {}

  public static reconstitute(props: ProductProps) {
    return new Product(props);
  }

  public addReview(reviewId: string): Result<undefined, DomainValidationError> {
    if (this.props.reviews.includes(reviewId)) {
      return Result.fail(new DomainValidationError('Product already includes this review'));
    }

    this.props.reviews.push(reviewId);
    return Result.ok();
  }

  public removeReview(reviewId: string): Result<undefined, DomainValidationError> {
    const index = this.props.reviews.indexOf(reviewId);

    if (index === -1) {
      return Result.fail(new DomainValidationError('Review not found'));
    }

    this.props.reviews.splice(index, 1);
    return Result.ok();
  }

  public updateRating(rating: ProductRating) {
    this.props.rating = rating;
  }

  public applyDiscount(discount: Discount): Result<undefined, DomainValidationError> {
    if (!discount) {
      return Result.fail(new DomainValidationError('Discount does not exist'));
    }

    if (!discount.isActive) {
      return Result.fail(new DomainValidationError('Discount is not active'));
    }

    if (!discount.products.includes(this.props._id)) {
      return Result.fail(new DomainValidationError('Discount not applicable on this product'));
    }

    let updatedPriceOrError: Result<ProductPrice, DomainValidationError>;

    if (discount.type.value === 'amount') {
      if (this.props.price.value - discount.value.value < 0) {
        return Result.fail(
          new DomainValidationError("Discount amount can't be larger than the price"),
        );
      }

      updatedPriceOrError = ProductPrice.create(this.props.price.value - discount.value.value);
    } else {
      updatedPriceOrError = ProductPrice.create(
        this.props.price.value * ((100 - discount.value.value) / 100),
      );
    }

    if (updatedPriceOrError.isErr()) {
      return Result.fail(new DomainValidationError(updatedPriceOrError.error.message));
    }

    const updatedPrice = updatedPriceOrError.value;
    this.props.originalPrice = this.props.price;
    this.props.price = updatedPrice;

    return Result.ok();
  }

  // public convertPrice(exchangeRates: Record<string, number>, currency = 'USD') {
  //   const rate = exchangeRates[currency];
  //   this.props.originalPrice = new Price({
  //     value: this.props.originalPrice.value * rate,
  //   });
  //   this.props.price = new Price({
  //     value: this.props.price.value * rate,
  //   });
  // }

  get _id() {
    return this.props._id;
  }

  get cover() {
    return this.props.cover;
  }

  get videos() {
    return this.props.videos;
  }

  get status() {
    return this.props.status;
  }

  get title() {
    return this.props.title;
  }

  get price() {
    return this.props.price;
  }

  get originalPrice() {
    return this.props.originalPrice;
  }

  get genres() {
    return this.props.genres;
  }

  get releaseDate() {
    return this.props.releaseDate;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get publisher() {
    return this.props.publisher;
  }

  get platform() {
    return this.props.platform;
  }

  get developers() {
    return this.props.developers;
  }

  get features() {
    return this.props.features;
  }

  get link() {
    return this.props.link;
  }

  get os() {
    return this.props.os;
  }

  get markdown() {
    return this.props.markdown;
  }

  get minimumRequirements() {
    return this.props.minimumRequirements;
  }

  get recommendedRequirements() {
    return this.props.recommendedRequirements;
  }

  get slug() {
    return this.props.slug;
  }

  get keys() {
    return this.props.keys;
  }

  get rating() {
    return this.props.rating;
  }

  get reviews() {
    return this.props.reviews;
  }

  get discount() {
    return this.props.discount;
  }

  get meta() {
    return this.props.meta;
  }

  get isUnavailable() {
    return this.props.keys.length === 0;
  }

  get images() {
    return this.props.images;
  }

  get allImages() {
    return this.props.allImages;
  }
}
