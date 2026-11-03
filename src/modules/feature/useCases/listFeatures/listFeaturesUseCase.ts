import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { FeatureDto } from '../../featureMapper';
import { FeatureQeuriesRepoI } from '../../repo/queries';
import { ListFeaturesRequestDto } from './listFeaturesRequestDto';

type Response = Result<FeatureDto[], UseCaseErrors.UnexpectedError>;

export class ListFeaturesUseCase implements UseCase<ListFeaturesRequestDto, Response> {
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
