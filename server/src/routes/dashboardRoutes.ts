import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { supabaseAdmin } from '../utils/supabase';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('*').eq('id', req.user.id).single();
    
    const { data: sessions } = await supabaseAdmin.from('interview_sessions').select('overall_score').eq('user_id', req.user.id).eq('status', 'completed');
    
    let interviewsCompleted = 0;
    let averageScore = 0;

    if (sessions && sessions.length > 0) {
      interviewsCompleted = sessions.length;
      averageScore = Math.round(sessions.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / sessions.length);
    }

    res.json({ profile, stats: { interviewsCompleted, averageScore } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

export default router;
