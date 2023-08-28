import { ProductModel } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { SearchProductsController } from './SearchProductsController';
import { SearchProductsUseCase } from './SearchProductsUseCase';

const productRepo = new ProductRepo(ProductModel);
const searchProductsUseCase = new SearchProductsUseCase(productRepo);
export const searchProductsController = new SearchProductsController(searchProductsUseCase);
