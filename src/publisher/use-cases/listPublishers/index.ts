import { PublisherModel } from '../../model';
import { PublisherRepo } from '../../PublisherRepo';
import { ListPublishersController } from './ListPublishersController';
import { ListPublishersUseCase } from './ListPublishersUseCase';

const publisherRepo = new PublisherRepo(PublisherModel);
const listPublishersUseCase = new ListPublishersUseCase(publisherRepo);
export const listPublishersController = new ListPublishersController(listPublishersUseCase);
