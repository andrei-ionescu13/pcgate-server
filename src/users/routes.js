import express from "express";
import { userController } from './index.js';
const router = express.Router();

router.post('/', userController.createUser);
router.get('/search', userController.searchUsers);
router.get('/:id', userController.getUser);

// router.delete('/:id', publisherController.deletePublisher)
// router.delete('/', publisherController.deleteMultiplePublishers)
// router.put('/:id', upload.single('logo'), publisherController.updatePublisher)

export default router;