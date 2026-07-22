import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export default function HistoryPage() {
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    const fetchHistory = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      
      const { data } = await supabase
        .from('interview_sessions')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
        
      if (data) setSessions(data);
    };
    fetchHistory();
  }, []);

  return (
    <div className="max-w-5xl mx-auto mt-4 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Interview History</h1>
      
      {sessions.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-lg border border-slate-200">
          <p className="text-slate-500 mb-4">You haven't completed any interviews yet.</p>
          <Link to="/interview/new">
            <Button>Start Your First Interview</Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Topic</th>
                <th className="px-6 py-4">Difficulty</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Score</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {sessions.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(s.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{s.topic}</td>
                  <td className="px-6 py-4">{s.difficulty}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-bold">{s.overall_score ? `${s.overall_score}%` : '-'}</td>
                  <td className="px-6 py-4 text-right">
                    {s.status === 'completed' ? (
                      <Link to={`/interview/${s.id}/result`} className="text-blue-600 hover:underline">View Report</Link>
                    ) : (
                      <Link to={`/interview/${s.id}`} className="text-blue-600 hover:underline">Resume</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
