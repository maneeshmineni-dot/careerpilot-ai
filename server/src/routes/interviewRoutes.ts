import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { startInterview, submitAnswer, getInterviewDetails, completeInterview } from '../controllers/interviewController';

const router = Router();

router.post('/start', requireAuth, startInterview);
router.post('/:id/answer', requireAuth, submitAnswer);
router.get('/:id', requireAuth, getInterviewDetails);
router.post('/:id/complete', requireAuth, completeInterview);

export default router;
