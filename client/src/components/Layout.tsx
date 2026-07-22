import { Outlet, Link, useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Button } from './Button';

export default function Layout({ user }: { user: User | null }) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <div className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-4 text-xl font-bold border-b border-slate-800">CareerPilot AI</div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/dashboard" className="block p-2 hover:bg-slate-800 rounded">Dashboard</Link>
          <Link to="/history" className="block p-2 hover:bg-slate-800 rounded">History</Link>
          <Link to="/study-plan" className="block p-2 hover:bg-slate-800 rounded">Study Plan</Link>
          <Link to="/profile" className="block p-2 hover:bg-slate-800 rounded">Profile</Link>
        </nav>
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center shrink-0">
          <div className="text-sm font-medium text-slate-500">
            {user?.email}
          </div>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>Sign Out</Button>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
