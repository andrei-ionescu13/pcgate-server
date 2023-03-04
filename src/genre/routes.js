import express from "express";
import { genreController } from './index.js'
const router = express.Router();

// router.get('/search', genreController.searchGenres)
router.get('/', genreController.listGenres);
// router.post('/', genreController.createGenre)
// router.delete('/:id', genreController.deleteGenre)
// router.delete('/', genreController.deleteMultipleGenres)
// router.put('/:id', genreController.updateGenre)

export default router;