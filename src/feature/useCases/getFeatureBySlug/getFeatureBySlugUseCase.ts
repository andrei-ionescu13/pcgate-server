import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { FeatureRepoI } from '../../featureRepo';
import { GetFeatureBySlugRequestDto } from './getFeatureBySlugRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class GetFeatureBySlugUseCase implements UseCase<GetFeatureBySlugRequestDto, Response> {
  constructor(private featureRepo: FeatureRepoI) {}

  execute = async (request: GetFeatureBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const feature = await this.featureRepo.getFeatureBySlug(slug);
      const found = !!feature;

      if (!found) {
        return left(new AppError.NotFound('Feature not found'));
      }

      return right(Result.ok(feature));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
