import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, Briefcase, FileText,
  Award, LogOut, GraduationCap, User, SendHorizonal, Trophy,
  ChevronLeft, ChevronRight, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const adminLinks = [
  { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard',    end: true },
  { to: '/admin/students',     icon: Users,           label: 'Students'              },
  { to: '/admin/companies',    icon: Building2,       label: 'Companies'             },
  { to: '/admin/jobs',         icon: Briefcase,       label: 'Jobs'                  },
  { to: '/admin/applications', icon: FileText,        label: 'Applications'          },
  { to: '/admin/placements',   icon: Award,           label: 'Placements'            },
];

const studentLinks = [
  { to: '/student',              icon: LayoutDashboard, label: 'Dashboard',       end: true },
  { to: '/student/profile',      icon: User,            label: 'My Profile'               },
  { to: '/student/jobs',         icon: Briefcase,       label: 'Browse Jobs'              },
  { to: '/student/applications', icon: SendHorizonal,   label: 'My Applications'          },
  { to: '/student/placement',    icon: Trophy,          label: 'Placement Result'         },
];

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 248 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="h-screen flex flex-col overflow-hidden fixed left-0 top-0 z-30
                 bg-[#0a0f1e] border-r border-white/5"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-[65px] border-b border-white/5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/30">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18 }}
            >
              <span className="font-black text-white text-lg tracking-tight whitespace-nowrap">Place</span>
              <span className="font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400 text-lg">Pro</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Role badge */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-3 mt-4 mb-2 px-3 py-2 rounded-xl bg-white/5 border border-white/8"
          >
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Logged in as</p>
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isAdmin ? 'bg-indigo-400' : 'bg-emerald-400'}`} />
              <span className={`text-[11px] font-medium capitalize ${isAdmin ? 'text-indigo-400' : 'text-emerald-400'}`}>
                {user?.role}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section label */}
      <AnimatePresence>
        {!collapsed && (
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="px-5 mb-1 text-[10px] font-bold text-slate-600 uppercase tracking-widest"
          >
            Navigation
          </motion.p>
        )}
      </AnimatePresence>

      {/* Nav Links */}
      <nav className="flex-1 px-2.5 space-y-0.5 overflow-y-auto py-1">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
              ${isActive
                ? 'bg-indigo-600/20 text-indigo-300 shadow-inner'
                : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="activePill"
                    className="absolute inset-0 rounded-xl bg-indigo-600/15 border border-indigo-500/20"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <div className={`relative shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all
                  ${isActive
                    ? 'bg-indigo-500/20 text-indigo-400'
                    : 'text-slate-500 group-hover:text-slate-300 group-hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="relative whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-2.5 pb-4 border-t border-white/5 pt-3">
        <button
          onClick={handleLogout}
          className="w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                     text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:bg-red-500/10 transition-all">
            <LogOut className="w-4 h-4" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[76px] w-6 h-6 bg-[#0a0f1e] border border-white/10
                   rounded-full flex items-center justify-center shadow-lg
                   hover:border-indigo-500/50 transition-all duration-200 z-10"
      >
        {collapsed
          ? <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          : <ChevronLeft  className="w-3.5 h-3.5 text-slate-400" />
        }
      </button>
    </motion.aside>
  );
};

export default Sidebar;
