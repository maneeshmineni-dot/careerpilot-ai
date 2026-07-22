import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import type { User } from '@supabase/supabase-js';

// Pages
import LandingPage from './pages/LandingPage.tsx';
import RegisterPage from './pages/RegisterPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import OnboardingPage from './pages/OnboardingPage.tsx';
import DashboardPage from './pages/DashboardPage.tsx';
import InterviewSetupPage from './pages/InterviewSetupPage.tsx';
import LiveInterviewPage from './pages/LiveInterviewPage.tsx';
import FinalReportPage from './pages/FinalReportPage.tsx';
import HistoryPage from './pages/HistoryPage.tsx';
import StudyPlanPage from './pages/StudyPlanPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import Layout from './components/Layout.tsx';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={!user ? <LandingPage /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
        
        {/* Protected Routes */}
        <Route element={<Layout user={user} />}>
          <Route path="/onboarding" element={user ? <OnboardingPage /> : <Navigate to="/login" />} />
          <Route path="/dashboard" element={user ? <DashboardPage /> : <Navigate to="/login" />} />
          <Route path="/interview/new" element={user ? <InterviewSetupPage /> : <Navigate to="/login" />} />
          <Route path="/interview/:id" element={user ? <LiveInterviewPage /> : <Navigate to="/login" />} />
          <Route path="/interview/:id/result" element={user ? <FinalReportPage /> : <Navigate to="/login" />} />
          <Route path="/history" element={user ? <HistoryPage /> : <Navigate to="/login" />} />
          <Route path="/study-plan" element={user ? <StudyPlanPage /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
