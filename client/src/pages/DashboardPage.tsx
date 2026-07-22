import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';
import { Link, useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({ interviewsCompleted: 0, averageScore: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileData && !profileData.onboarding_completed) {
        navigate('/onboarding');
      }

      setProfile(profileData);

      const { data: sessions } = await supabase
        .from('interview_sessions')
        .select('overall_score')
        .eq('user_id', session.user.id)
        .eq('status', 'completed');

      if (sessions && sessions.length > 0) {
        const avg = sessions.reduce((acc, curr) => acc + (curr.overall_score || 0), 0) / sessions.length;
        setStats({
          interviewsCompleted: sessions.length,
          averageScore: Math.round(avg),
        });
      }
    };

    fetchDashboardData();
  }, [navigate]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <Link to="/interview/new">
          <Button>Start New Interview</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 mb-1">Target Role</h3>
          <div className="text-2xl font-bold text-slate-900">{profile?.target_role || 'Not set'}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 mb-1">Interviews Completed</h3>
          <div className="text-2xl font-bold text-slate-900">{stats.interviewsCompleted}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-sm font-medium text-slate-500 mb-1">Average Score</h3>
          <div className="text-2xl font-bold text-slate-900">{stats.averageScore}%</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h2>
        <div className="space-x-4">
          <Link to="/history">
            <Button variant="outline">View History</Button>
          </Link>
          <Link to="/study-plan">
            <Button variant="outline">View Study Plan</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
