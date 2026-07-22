import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useNavigate } from 'react-router-dom';

export default function InterviewSetupPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);

  const [formData, setFormData] = useState({
    interview_type: 'Technical',
    topic: 'React',
    difficulty: 'Medium',
    total_questions: 5,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/profile`, {
          headers: { 'Authorization': `Bearer ${session.access_token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
          setFormData(prev => ({ ...prev, topic: data.known_technologies?.[0] || 'JavaScript' }));
        }
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user || !profile) return;

    try {
      // In a full implementation, we'd call the backend API `/api/interviews/start` here
      // which would create the session and return the ID.
      // For now, since the backend API isn't fully wired to the frontend yet, 
      // we'll make a POST request to our Node API.
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/interviews/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          target_role: profile.target_role,
          interview_type: formData.interview_type,
          topic: formData.topic,
          difficulty: formData.difficulty,
          total_questions: Number(formData.total_questions)
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to start interview');
      }

      const data = await response.json();
      navigate(`/interview/${data.session_id}`);
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-slate-200 mt-4">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Setup Mock Interview</h1>
      
      <form onSubmit={handleStart} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Interview Type</label>
          <select name="interview_type" value={formData.interview_type} onChange={handleChange} className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400">
            <option>Technical</option>
            <option>HR</option>
            <option>Mixed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
          <Input name="topic" value={formData.topic} onChange={handleChange} placeholder="e.g., React, Node.js, System Design" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
          <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400">
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Number of Questions</label>
          <select name="total_questions" value={formData.total_questions} onChange={handleChange} className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400">
            <option value="3">3</option>
            <option value="5">5</option>
            <option value="10">10</option>
          </select>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Starting...' : 'Start Interview'}
        </Button>
      </form>
    </div>
  );
}
