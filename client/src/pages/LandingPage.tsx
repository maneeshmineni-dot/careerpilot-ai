import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="text-xl font-bold text-slate-900">CareerPilot AI</div>
        <div className="space-x-4">
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">Log in</Link>
          <Link to="/register">
            <Button>Sign Up</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-6">
          Nail your next technical interview
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mb-10">
          CareerPilot AI is your personal interview coach. Practice with realistic questions, get instant actionable feedback, and land your dream job faster.
        </p>
        <Link to="/register">
          <Button size="lg" className="text-lg">Start Practicing for Free</Button>
        </Link>
      </main>
      
      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} CareerPilot AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
