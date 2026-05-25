import React from 'react';
import { Activity, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="glass-panel py-4 px-6 mb-6 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center space-x-3">
        <Activity className="text-primary-500 h-8 w-8" />
        <span className="text-xl font-bold text-slate-200 tracking-wide">Downtime Tracker</span>
      </div>
      
      {user && (
        <div className="flex items-center space-x-6">
          <div className="flex flex-col text-right">
            <span className="text-sm font-medium text-slate-200">{user.name || user.sub}</span>
            <span className="text-xs text-primary-500 uppercase tracking-wider font-semibold">{user.role}</span>
          </div>
          <button 
            onClick={logout}
            className="flex items-center space-x-2 text-slate-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
