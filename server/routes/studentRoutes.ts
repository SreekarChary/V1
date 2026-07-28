import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { uploadCertificate } from '../utils/upload';
import {
  getProfile,
  updateProfile,
  addSkill,
  addProject,
  addInternship,
  uploadCert,
  getPublicProfileByDsid,
  downloadResume
} from '../controllers/studentController';

const router = Router();

// Public route for passport sharing
router.get('/public/:dsid', getPublicProfileByDsid as any);

// Protected student routes
router.get('/profile', authenticateToken as any, requireRole('student') as any, getProfile as any);
router.put('/profile', authenticateToken as any, requireRole('student') as any, updateProfile as any);
router.post('/skills', authenticateToken as any, requireRole('student') as any, addSkill as any);
router.post('/projects', authenticateToken as any, requireRole('student') as any, addProject as any);
router.post('/internships', authenticateToken as any, requireRole('student') as any, addInternship as any);
router.post('/certificates', authenticateToken as any, requireRole('student') as any, uploadCertificate.single('file'), uploadCert as any);
router.get('/resume', authenticateToken as any, requireRole('student') as any, downloadResume as any);

export default router;
