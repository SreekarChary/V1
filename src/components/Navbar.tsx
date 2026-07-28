import { Link, useNavigate } from 'react-router-dom';
import { Award, LogOut, User, Shield } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!token) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              <Award className="w-4 h-4" />
            </div>
            <Link to="/" className="font-display font-bold text-lg tracking-tight text-slate-800 hover:text-indigo-600 transition-colors flex items-center gap-2">
              <span>Digital Skill Passport</span>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold uppercase rounded tracking-wider border border-slate-200/60">Prototype v1.0</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 text-sm text-slate-600">
              {user?.role === 'college' ? (
                <span className="flex items-center px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 font-semibold text-[10px] uppercase tracking-wider border border-indigo-150">
                  <Shield className="w-3.5 h-3.5 mr-1" /> College Role
                </span>
              ) : (
                <span className="flex items-center px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-semibold text-[10px] uppercase tracking-wider border border-slate-200">
                  <User className="w-3.5 h-3.5 mr-1" /> Student Role
                </span>
              )}
              <span className="hidden sm:inline font-mono text-xs text-slate-500">{user?.email}</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-all font-semibold border border-slate-200 hover:border-red-100 cursor-pointer uppercase tracking-wider"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
