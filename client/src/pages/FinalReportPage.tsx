import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';

export default function FinalReportPage() {
  const { id } = useParams();
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const fetchReport = async () => {
      const { data } = await supabase.from('interview_sessions').select('*').eq('id', id).single();
      setSession(data);
    };
    fetchReport();
  }, [id]);

  if (!session) return <div className="p-6">Loading report...</div>;
  if (session.status !== 'completed') return <div className="p-6">Report not ready yet. Please complete the interview.</div>;

  return (
    <div className="max-w-4xl mx-auto mt-4 space-y-6">
      <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Interview Performance Report</h1>
        <p className="text-slate-600 mb-6">{session.target_role} • {session.topic} • {session.difficulty}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-50 p-6 rounded-lg text-center border border-slate-200">
            <div className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-1">Overall Score</div>
            <div className="text-5xl font-extrabold text-blue-600">{session.overall_score}%</div>
          </div>
          <div className="bg-slate-50 p-6 rounded-lg text-center border border-slate-200">
            <div className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-1">Performance Level</div>
            <div className="text-3xl font-bold text-slate-800 mt-2">{session.performance_level}</div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Technical Summary</h2>
            <p className="text-slate-700 leading-relaxed">{session.technical_summary}</p>
          </div>
          
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Communication Summary</h2>
            <p className="text-slate-700 leading-relaxed">{session.communication_summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-bold text-green-700 mb-2 flex items-center">
                <span className="mr-2">✓</span> Strong Areas
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {session.strong_areas?.map((area: string, i: number) => <li key={i}>{area}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-700 mb-2 flex items-center">
                <span className="mr-2">⚠</span> Areas to Improve
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {session.weak_areas?.map((area: string, i: number) => <li key={i}>{area}</li>)}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Topics to Revise</h2>
            <div className="flex flex-wrap gap-2">
              {session.topics_to_revise?.map((topic: string, i: number) => (
                <span key={i} className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
                  {topic}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-lg border border-blue-100 mt-8">
            <p className="text-blue-800 italic">{session.final_message}</p>
          </div>
        </div>
        
        <div className="mt-8 flex justify-end space-x-4">
          <Link to="/history">
            <Button variant="outline">View All History</Button>
          </Link>
          <Link to="/study-plan">
            <Button>Generate Study Plan</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
