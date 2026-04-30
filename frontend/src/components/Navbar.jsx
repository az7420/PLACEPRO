import { Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const breadcrumb = {
  '/admin':              ['Dashboard'],
  '/admin/students':     ['Admin', 'Students'],
  '/admin/companies':    ['Admin', 'Companies'],
  '/admin/jobs':         ['Admin', 'Jobs'],
  '/admin/applications': ['Admin', 'Applications'],
  '/admin/placements':   ['Admin', 'Placements'],
  '/student':            ['Dashboard'],
  '/student/profile':    ['Student', 'My Profile'],
  '/student/jobs':       ['Student', 'Browse Jobs'],
  '/student/applications': ['Student', 'My Applications'],
  '/student/placement':  ['Student', 'Placement Result'],
};

const Navbar = ({ darkMode, setDarkMode, pageTitle }) => {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const crumbs = breadcrumb[location.pathname] || [pageTitle];

  return (
    <header className="h-[65px] bg-white/80 dark:bg-[#0a0f1e]/80 backdrop-blur-xl
                       border-b border-slate-200/60 dark:border-white/5
                       flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        {crumbs.map((crumb, i) => (
          <span key={crumb} className="flex items-center gap-2">
            {i > 0 && <span className="text-slate-300 dark:text-slate-700">/</span>}
            <span className={`text-sm font-${i === crumbs.length - 1 ? 'bold' : 'medium'}
              ${i === crumbs.length - 1
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-slate-600'
              }`}>
              {crumb}
            </span>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-9 h-9 flex items-center justify-center rounded-xl
                     bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/8
                     text-slate-500 dark:text-slate-400
                     hover:bg-slate-200 dark:hover:bg-white/10 transition-all duration-200"
          title="Toggle dark mode"
        >
          {darkMode
            ? <Sun  className="w-4 h-4 text-amber-400" />
            : <Moon className="w-4 h-4 text-slate-500" />
          }
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1" />

        {/* User Avatar */}
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-md
            bg-gradient-to-br ${isAdmin
              ? 'from-indigo-500 to-violet-600 shadow-indigo-500/30'
              : 'from-emerald-500 to-teal-600 shadow-emerald-500/30'
            }`}
          >
            <span className="text-white text-sm font-bold">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800 dark:text-white leading-none">
              {user?.name}
            </p>
            <p className={`text-[11px] font-medium capitalize mt-0.5 ${isAdmin ? 'text-indigo-500' : 'text-emerald-500'}`}>
              {user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
