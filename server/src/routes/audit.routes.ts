import { Router } from 'express';
import { auditController } from '../controllers/audit.controller';

const router = Router();

// Route logic delegates immediately to controller
router.post('/audit', auditController);

export default router;
