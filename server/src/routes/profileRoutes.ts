import { Router } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import { supabaseAdmin } from '../utils/supabase';

const router = Router();

router.get('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    let { data, error } = await supabaseAdmin.from('profiles').select('*').eq('id', req.user.id).maybeSingle();
    if (!data) {
       // Create dummy profile if missing
       const { data: newData, error: insErr } = await supabaseAdmin.from('profiles').insert({
         id: req.user.id,
         full_name: req.user.email?.split('@')[0] || 'User',
         email: req.user.email
       }).select('*').single();
       if (insErr) throw insErr;
       data = newData;
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.put('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('profiles').update(req.body).eq('id', req.user.id).select().single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
