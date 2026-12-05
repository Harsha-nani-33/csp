import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import {
  submitApplication,
  getMyApplications,
  getApplicationDetails,
  trackApplicationPublic,
  uploadAdditionalDocument,
  downloadDocument
} from '../controllers/applicationController.js';

const router = Router();

const applicationUpload = uploadMiddleware.fields([
  { name: 'identityProof', maxCount: 1 },
  { name: 'landOwnershipDocument', maxCount: 1 },
  { name: 'addressProof', maxCount: 1 },
  { name: 'bankPassbook', maxCount: 1 },
  { name: 'farmerRegistrationCertificate', maxCount: 1 }
]);

router.get('/track/:applicationId', trackApplicationPublic);
router.get('/documents/:docId', authenticate, downloadDocument);

router.post('/', authenticate, requireRole('farmer'), applicationUpload, submitApplication);
router.get('/my', authenticate, requireRole('farmer'), getMyApplications);
router.post(
  '/:id/additional-document',
  authenticate,
  requireRole('farmer'),
  uploadMiddleware.single('document'),
  uploadAdditionalDocument
);
router.get('/:id', authenticate, getApplicationDetails);

export default router;
