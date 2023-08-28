import { ProductModel } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { GetProductBySlugController } from './GetProductBySlugController';
import { GetProductBySlugUseCase } from './GetProductBySlugUseCase';

const productRepo = new ProductRepo(ProductModel);
const getProductBySlugUseCase = new GetProductBySlugUseCase(productRepo);
export const getProductBySlugController = new GetProductBySlugController(getProductBySlugUseCase);
