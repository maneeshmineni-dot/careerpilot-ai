import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button } from '../components/Button';

export default function LiveInterviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [question, setQuestion] = useState<any>(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let channel: any;

    const fetchState = async () => {
      if (!id) return;

      const { data: { session: authSession } } = await supabase.auth.getSession();
      if (!authSession?.user) return;

      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/interviews/${id}`, {
        headers: {
          'Authorization': `Bearer ${authSession.access_token}`
        }
      });
      const data = await res.json();
      setSession(data.session);

      if (data.session.status === 'completed') {
        navigate(`/interview/${id}/result`);
        return;
      }

      // Find current question (the one where order == current_question_number)
      const currentQ = data.questions?.find((q: any) => q.question_order === data.session.current_question_number);
      setQuestion(currentQ || null);
    };

    fetchState();

    // Subscribe to realtime updates for this specific session
    channel = supabase.channel(`session-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'interview_sessions', filter: `id=eq.${id}` },
        (payload) => {
          setSession(payload.new);
          if (payload.new.processing_status === 'question_ready' || payload.new.processing_status === 'saving_result') {
             fetchState();
          }
          if (payload.new.status === 'completed') {
             navigate(`/interview/${id}/result`);
          }
        }
      )
      .subscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [id, navigate]);

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);

    try {
      const { data: { session: authSession } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/interviews/${id}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authSession?.access_token}`
        },
        body: JSON.stringify({
          student_answer: answer,
          experience_level: 'Beginner' // Ideally from profile
        })
      });

      if (!res.ok) throw new Error('Failed to submit answer');
      setAnswer('');
    } catch (err) {
      console.error(err);
      alert('Error submitting answer');
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = () => {
    switch (session?.processing_status) {
      case 'generating_question': return 'Generating your next question...';
      case 'evaluating_answer': return 'Evaluating your answer...';
      case 'saving_result': return 'Saving results...';
      case 'failed': return 'An error occurred. Please try again.';
      default: return null;
    }
  };

  if (!session) return <div className="p-6">Loading interview session...</div>;

  const isBusy = session.processing_status !== 'question_ready' && session.processing_status !== 'waiting';

  return (
    <div className="max-w-3xl mx-auto mt-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Question {session.current_question_number} of {session.total_questions}
        </h1>
        <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          {session.topic} • {session.difficulty}
        </div>
      </div>

      {isBusy && (
        <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded mb-6 flex items-center animate-pulse">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {renderStatus()}
        </div>
      )}

      {question && !isBusy && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-6">
          <h2 className="text-lg font-medium text-slate-900 mb-4">{question.question}</h2>
          
          <textarea
            className="w-full h-48 p-3 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-400 mb-4"
            placeholder="Type your answer here..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={loading || isBusy}
          />
          
          <div className="flex justify-end">
            <Button 
              onClick={handleSubmitAnswer} 
              disabled={loading || isBusy || !answer.trim()}
            >
              Submit Answer
            </Button>
          </div>
        </div>
      )}

      {session.current_question_number > session.total_questions && (
        <div className="text-center mt-10">
          <h2 className="text-xl font-bold mb-4">Interview Complete!</h2>
          <Button onClick={async () => {
            const { data: { session: authSession } } = await supabase.auth.getSession();
            await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/interviews/${id}/complete`, {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${authSession?.access_token}` }
            });
          }}>
            Generate Final Report
          </Button>
        </div>
      )}
    </div>
  );
}
