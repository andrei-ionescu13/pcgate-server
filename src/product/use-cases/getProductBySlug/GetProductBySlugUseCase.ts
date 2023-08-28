import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { Product } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { GetProductBySlugUseErrors } from './GetProductBySlugErrors';
import { GetProductBySlugRequestDto } from './GetProductBySlugRequestDto';

type Response = Either<
  GetProductBySlugUseErrors.NotFoundError | AppError.UnexpectedError,
  Result<Product>
>;

export class GetProductBySlugUseCase implements UseCase<GetProductBySlugRequestDto, Response> {
  constructor(private productRepo: ProductRepo) {}

  execute = async (request: GetProductBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const product = await this.productRepo.getProductBySlug(slug);
      const found = !!product;

      if (!found) {
        return left(new GetProductBySlugUseErrors.NotFoundError());
      }

      return right(
        Result.ok<Product>({
          ...product,
          genres: product.genres.map((genre) => genre.name),
          publisher: product.publisher.name,
        }),
      );
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
