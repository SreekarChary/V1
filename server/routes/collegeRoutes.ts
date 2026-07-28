import { Router } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import {
  getStudents,
  getStudentDetail,
  verifyCertificate,
  verifySkill,
  verifyProject,
  verifyInternship
} from '../controllers/collegeController';

const router = Router();

// Protect all routes with college admin check
router.use(authenticateToken as any, requireRole('college') as any);

router.get('/students', getStudents as any);
router.get('/students/:id', getStudentDetail as any);
router.post('/certificates/:certificateId/verify', verifyCertificate as any);
router.post('/skills/:studentId/verify', verifySkill as any);
router.post('/projects/:projectId/verify', verifyProject as any);
router.post('/internships/:internshipId/verify', verifyInternship as any);

export default router;
