import express from "express";
import { languageController } from './controller.js'
const router = express.Router();

router.get('/', languageController.listLanguages)

export default router;