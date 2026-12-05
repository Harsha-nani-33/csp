import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  getAdminStats,
  listFarmers,
  listAllApplications,
  updateApplicationStatus,
  verifyDocument,
  updateInstallationProgress,
  createScheme,
  createAnnouncement,
  sendNotification,
  listContactInquiries
} from '../controllers/adminController.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/stats', getAdminStats);
router.get('/farmers', listFarmers);
router.get('/applications', listAllApplications);
router.patch('/applications/:id/status', updateApplicationStatus);
router.patch('/documents/:docId/verify', verifyDocument);
router.patch('/installations/:installationId', updateInstallationProgress);
router.post('/schemes', createScheme);
router.post('/announcements', createAnnouncement);
router.post('/notifications', sendNotification);
router.get('/inquiries', listContactInquiries);

export default router;
