import { ProductModel } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { ListNewReleasesController } from './ListNewReleasesController';
import { ListNewReleasesUseCase } from './ListNewReleasesUseCase';

const productRepo = new ProductRepo(ProductModel);
const listNewReleasesUseCase = new ListNewReleasesUseCase(productRepo);
export const listNewReleasesController = new ListNewReleasesController(listNewReleasesUseCase);
