import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { supabaseAdmin } from '../utils/supabase';
import { generateStudyPlan } from '../services/geminiService';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const { data } = await supabaseAdmin.from('study_plans').select('*').eq('user_id', req.user.id).order('created_at', { ascending: false });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch study plans' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const { data: profile } = await supabaseAdmin.from('profiles').select('*').eq('id', req.user.id).single();
    
    const studyPlanContent = await generateStudyPlan({
      target_role: profile?.target_role || 'Developer',
      experience_level: profile?.experience_level || 'Beginner',
      weak_areas: profile?.weak_technologies?.join(', ') || 'None',
      daily_time: profile?.daily_preparation_minutes || 60
    });

    const { data, error } = await supabaseAdmin.from('study_plans').insert({
      user_id: req.user.id,
      plan_title: studyPlanContent.plan_title,
      plan_content: studyPlanContent.days
    }).select('*').single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate study plan' });
  }
});

export default router;
