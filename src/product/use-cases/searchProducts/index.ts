import { DeveloperRepo } from '../../../developer/developerRepo';
import { DeveloperModel } from '../../../developer/model';
import { FeatureRepo } from '../../../feature/featureRepo';
import { FeatureModel } from '../../../feature/model';
import { GenreRepo } from '../../../genre/GenreRepo';
import { GenreModel } from '../../../genre/model';
import { OperatingSystemModel } from '../../../operating-system/model';
import { OperatingSystemRepo } from '../../../operating-system/operatingSystemRepo';
import { PlatformModel } from '../../../platform/model';
import { PlatformRepo } from '../../../platform/PlatformRepo';
import { PublisherModel } from '../../../publisher/model';
import { PublisherRepo } from '../../../publisher/PublisherRepo';
import { ProductModel } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { SearchProductsController } from './SearchProductsController';
import { SearchProductsUseCase } from './SearchProductsUseCase';

const productRepo = new ProductRepo(ProductModel);
const developerRepo = new DeveloperRepo(DeveloperModel);
const featureRepo = new FeatureRepo(FeatureModel);
const genreRepo = new GenreRepo(GenreModel);
const operatingSystemRepo = new OperatingSystemRepo(OperatingSystemModel);
const platformRepo = new PlatformRepo(PlatformModel);
const publisherRepo = new PublisherRepo(PublisherModel);
const searchProductsUseCase = new SearchProductsUseCase(
  productRepo,
  developerRepo,
  featureRepo,
  genreRepo,
  operatingSystemRepo,
  platformRepo,
  publisherRepo,
);
export const searchProductsController = new SearchProductsController(searchProductsUseCase);
