import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';

export default function StudyPlanPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPlans = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/study-plans`, {
      headers: { 'Authorization': `Bearer ${session.access_token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setPlans(data);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const generatePlan = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/study-plans`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      if (res.ok) {
        await fetchPlans();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate study plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-4 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Study Plans</h1>
        <Button onClick={generatePlan} disabled={loading}>
          {loading ? 'Generating...' : 'Generate New 7-Day Plan'}
        </Button>
      </div>

      {plans.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-lg border border-slate-200">
          <p className="text-slate-500 mb-4">You don't have any study plans yet.</p>
          <Button onClick={generatePlan} disabled={loading}>Generate Your First Plan</Button>
        </div>
      ) : (
        <div className="space-y-8">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">{plan.plan_title}</h2>
              <div className="space-y-4">
                {plan.plan_content.map((day: any, i: number) => (
                  <div key={i} className="border border-slate-100 rounded-md p-4 bg-slate-50">
                    <h3 className="font-bold text-lg text-slate-800 mb-2">Day {day.day}: {day.topic}</h3>
                    <p className="text-sm font-medium text-blue-600 mb-2">Objective: {day.objective}</p>
                    <p className="text-slate-700 text-sm mb-1"><span className="font-semibold">Learning:</span> {day.learning_activity}</p>
                    <p className="text-slate-700 text-sm mb-2"><span className="font-semibold">Practice:</span> {day.practice_activity}</p>
                    <p className="text-xs text-slate-500">Duration: {day.duration_minutes} mins</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
