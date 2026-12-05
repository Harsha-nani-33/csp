import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  getFarmerMonitoring,
  ingestSensorTelemetry
} from '../controllers/monitoringController.js';

const router = Router();

router.get('/', authenticate, requireRole('farmer'), getFarmerMonitoring);
router.post('/ingest', authenticate, requireRole('admin'), ingestSensorTelemetry);

export default router;
