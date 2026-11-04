import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { FeatureDto } from '../../featureMapper';
import { FeatureQeuriesRepoI } from '../../repo/queries';

type Response = Result<FeatureDto[], UseCaseErrors.UnexpectedError>;

export class ListFeaturesUseCase implements UseCase<void, Response> {
  constructor(private featureQeuriesRepo: FeatureQeuriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const features = await this.featureQeuriesRepo.listFeatures();
      return Result.ok(features);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
