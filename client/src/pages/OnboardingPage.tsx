import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useNavigate } from 'react-router-dom';

export default function OnboardingPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    university: '',
    current_year: '',
    target_role: 'Full-Stack Developer',
    experience_level: 'Beginner',
    preferred_difficulty: 'Easy',
    known_technologies: '',
    weak_technologies: '',
    daily_preparation_minutes: 60,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const known_techs = formData.known_technologies.split(',').map(s => s.trim()).filter(Boolean);
    const weak_techs = formData.weak_technologies.split(',').map(s => s.trim()).filter(Boolean);

    const { error } = await supabase
      .from('profiles')
      .update({
        university: formData.university,
        current_year: formData.current_year,
        target_role: formData.target_role,
        experience_level: formData.experience_level,
        preferred_difficulty: formData.preferred_difficulty,
        known_technologies: known_techs,
        weak_technologies: weak_techs,
        daily_preparation_minutes: formData.daily_preparation_minutes,
        onboarding_completed: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', session.user.id);

    if (!error) {
      navigate('/dashboard');
    } else {
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-slate-200 mt-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Complete Your Profile</h1>
      <p className="text-slate-600 mb-6">Let's tailor your interview prep to your goals.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">University</label>
            <Input name="university" value={formData.university} onChange={handleChange} placeholder="e.g., State University" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Current Year</label>
            <Input name="current_year" value={formData.current_year} onChange={handleChange} placeholder="e.g., Senior" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Target Role</label>
            <select name="target_role" value={formData.target_role} onChange={handleChange} className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400">
              <option>Frontend Developer</option>
              <option>Backend Developer</option>
              <option>Full-Stack Developer</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Experience Level</label>
            <select name="experience_level" value={formData.experience_level} onChange={handleChange} className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400">
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Known Technologies (comma separated)</label>
          <Input name="known_technologies" value={formData.known_technologies} onChange={handleChange} placeholder="React, Node.js, TypeScript" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Weak Technologies (comma separated)</label>
          <Input name="weak_technologies" value={formData.weak_technologies} onChange={handleChange} placeholder="SQL, Docker, System Design" />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Saving...' : 'Complete Profile'}
        </Button>
      </form>
    </div>
  );
}
