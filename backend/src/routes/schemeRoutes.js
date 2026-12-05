import { Router } from 'express';
import {
  listSchemes,
  getSchemeById,
  listAnnouncements
} from '../controllers/schemeController.js';

const router = Router();

router.get('/', listSchemes);
router.get('/announcements/latest', listAnnouncements);
router.get('/:id', getSchemeById);

export default router;
