import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { FeatureDto } from '../../featureMapper';
import { FeatureQeuriesRepoI } from '../../repo/queries';
import { GetFeatureBySlugRequestDto } from './getFeatureBySlugRequestDto';

type Response = Result<FeatureDto, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class GetFeatureBySlugUseCase implements UseCase<GetFeatureBySlugRequestDto, Response> {
  constructor(private featureQeuriesRepo: FeatureQeuriesRepoI) {}

  execute = async (request: GetFeatureBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const feature = await this.featureQeuriesRepo.getFeatureBySlug(slug);
      const found = !!feature;

      if (!found) {
        return Result.fail(new UseCaseErrors.NotFound('Feature not found'));
      }

      return Result.ok(feature);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
