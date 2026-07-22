import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/profile`, {
        headers: { 'Authorization': `Bearer ${session.access_token}` }
      });
      if (res.ok) setProfile(await res.json());
    };
    fetchProfile();
  }, []);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setProfile((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          full_name: profile.full_name,
          university: profile.university,
          current_year: profile.current_year,
          target_role: profile.target_role,
          experience_level: profile.experience_level,
          known_technologies: typeof profile.known_technologies === 'string' ? profile.known_technologies.split(',') : profile.known_technologies,
          weak_technologies: typeof profile.weak_technologies === 'string' ? profile.weak_technologies.split(',') : profile.weak_technologies,
        })
      });
      if (res.ok) setSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!profile) return <div className="p-6">Loading profile...</div>;

  return (
    <div className="max-w-2xl mx-auto mt-4 p-6 bg-white rounded-lg shadow-sm border border-slate-200">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Profile Settings</h1>
      
      {success && <div className="mb-6 p-3 bg-green-50 text-green-700 border border-green-200 rounded">Profile updated successfully!</div>}
      
      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
          <Input name="full_name" value={profile.full_name || ''} onChange={handleChange} />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">University</label>
            <Input name="university" value={profile.university || ''} onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Current Year</label>
            <Input name="current_year" value={profile.current_year || ''} onChange={handleChange} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Target Role</label>
            <Input name="target_role" value={profile.target_role || ''} onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Experience Level</label>
            <select name="experience_level" value={profile.experience_level || 'Beginner'} onChange={handleChange} className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400">
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Known Technologies</label>
          <Input name="known_technologies" value={Array.isArray(profile.known_technologies) ? profile.known_technologies.join(', ') : profile.known_technologies || ''} onChange={handleChange} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Weak Technologies</label>
          <Input name="weak_technologies" value={Array.isArray(profile.weak_technologies) ? profile.weak_technologies.join(', ') : profile.weak_technologies || ''} onChange={handleChange} />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Saving...' : 'Save Profile'}
        </Button>
      </form>
    </div>
  );
}
