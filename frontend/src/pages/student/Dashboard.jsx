import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase, SendHorizonal, Award, ArrowRight,
  Trophy, Clock, CheckCircle, XCircle, Zap,
  TrendingUp, Star, MapPin, IndianRupee
} from 'lucide-react';
import { applicationsApi, jobsApi, placementsApi } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { animate } from 'framer-motion';

// ── Animated counter ─────────────────────────────────────────────────────────
const Counter = ({ to }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(to || 0), {
      duration: 1.2, ease: [0.16, 1, 0.3, 1],
      onUpdate: v => setVal(Math.floor(v)),
    });
    return c.stop;
  }, [to]);
  return <>{val}</>;
};

// ── Status chip ──────────────────────────────────────────────────────────────
const STATUS_CFG = {
  pending:     { color: '#f59e0b', bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   icon: Clock,        label: 'Pending'     },
  shortlisted: { color: '#6366f1', bg: 'bg-indigo-500/10',  border: 'border-indigo-500/20',  icon: Star,         label: 'Shortlisted' },
  offered:     { color: '#10b981', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: Zap,          label: 'Offered'     },
  placed:      { color: '#8b5cf6', bg: 'bg-violet-500/10',  border: 'border-violet-500/20',  icon: CheckCircle,  label: 'Placed ✨'   },
  rejected:    { color: '#ef4444', bg: 'bg-red-500/10',     border: 'border-red-500/20',     icon: XCircle,      label: 'Rejected'    },
};

const StatusChip = ({ status }) => {
  const cfg = STATUS_CFG[status] || STATUS_CFG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.border}`}
      style={{ color: cfg.color }}>
      <Icon className="w-3 h-3" /> {cfg.label}
    </span>
  );
};

// ── Journey step ─────────────────────────────────────────────────────────────
const steps = [
  { label: 'Apply',       icon: SendHorizonal, color: '#6366f1' },
  { label: 'Shortlist',   icon: Star,          color: '#f59e0b' },
  { label: 'Offer',       icon: Zap,           color: '#10b981' },
  { label: 'Placed! 🏆',  icon: Trophy,        color: '#8b5cf6' },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ jobsTotal: 0, applications: [], placement: null });
  const [loading, setLoading] = useState(true);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    Promise.all([
      jobsApi.getAll({ limit: 1 }),
      applicationsApi.getMine(),
      placementsApi.getMine(),
    ]).then(([jRes, aRes, pRes]) => {
      setData({
        jobsTotal: jRes.data.pagination.total,
        applications: aRes.data.data || [],
        placement: pRes.data.data || null,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const { jobsTotal, applications, placement } = data;
  const latestApps = applications.slice(0, 3);
  const shortlisted = applications.filter(a => a.status === 'shortlisted' || a.status === 'offered' || a.status === 'placed').length;

  // Journey progress
  const journeyStep = placement ? 3 : shortlisted > 0 ? 2 : applications.length > 0 ? 1 : 0;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── Hero Banner ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl p-7
                   bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700
                   shadow-xl shadow-indigo-500/20"
      >
        {/* Decorative blobs */}
        <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 left-12 w-40 h-40 bg-violet-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-4 right-32 w-20 h-20 bg-pink-400/15 rounded-full blur-xl pointer-events-none" />

        <div className="relative flex items-center justify-between gap-6 flex-wrap">
          <div>
            <p className="text-indigo-200 text-sm font-medium">{greeting},</p>
            <h2 className="text-3xl font-black text-white mt-0.5">
              {user?.name?.split(' ')[0]} 👋
            </h2>
            <p className="text-indigo-200 mt-1.5 text-sm max-w-xs">
              {placement
                ? "🎉 Congratulations! You've been placed!"
                : `You have ${applications.length} application${applications.length !== 1 ? 's' : ''} in progress. Keep going!`}
            </p>
          </div>
          <Link
            to="/student/jobs"
            className="flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-600 font-bold text-sm rounded-xl
                       hover:bg-indigo-50 transition-all duration-200 shadow-lg shadow-black/10 shrink-0 active:scale-[0.97]"
          >
            Browse Jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>

      {/* ── Stats Row ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Open Jobs',       value: jobsTotal,           icon: Briefcase,     from: 'from-blue-500',    to: 'to-cyan-500',    shadow: 'shadow-blue-500/25' },
          { label: 'Applied',         value: applications.length, icon: SendHorizonal, from: 'from-indigo-500',  to: 'to-violet-500',  shadow: 'shadow-indigo-500/25' },
          { label: 'Shortlisted',     value: shortlisted,         icon: Star,          from: 'from-amber-500',   to: 'to-orange-500',  shadow: 'shadow-amber-500/25' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -3 }}
              className={`card p-5 flex items-center gap-4 cursor-default`}
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.from} ${card.to}
                              flex items-center justify-center shadow-md ${card.shadow} shrink-0`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-800 dark:text-white">
                  {loading ? '—' : <Counter to={card.value} />}
                </p>
                <p className="text-xs font-medium text-slate-400 mt-0.5">{card.label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Journey Progress + Recent Apps ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Journey */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="lg:col-span-2 card"
        >
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            <h3 className="font-bold text-slate-800 dark:text-white text-sm">Your Journey</h3>
          </div>

          <div className="space-y-3">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const done = i < journeyStep;
              const current = i === journeyStep;
              return (
                <div key={step.label} className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all
                      ${done    ? 'bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/30' : ''}
                      ${current ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0f1729]' : ''}
                    `}
                    style={{
                      background: done ? undefined : current ? step.color + '22' : '#1e2d4520',
                      ringColor: current ? step.color : undefined,
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color: done ? '#fff' : current ? step.color : '#475569' }} />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${done || current ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                      {step.label}
                    </p>
                  </div>
                  {done && (
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                  {current && (
                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: step.color }} />
                  )}
                </div>
              );
            })}
          </div>

          {placement && (
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/student/placement"
                className="flex items-center gap-2 text-sm font-semibold text-violet-600 dark:text-violet-400 hover:underline"
              >
                <Trophy className="w-4 h-4" /> View Placement Details <ArrowRight className="w-3.5 h-3.5 ml-auto" />
              </Link>
            </div>
          )}
        </motion.div>

        {/* Recent Applications */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.5 }}
          className="lg:col-span-3 card"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <SendHorizonal className="w-4 h-4 text-indigo-500" />
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Recent Applications</h3>
            </div>
            {applications.length > 0 && (
              <Link to="/student/applications"
                className="text-xs font-semibold text-indigo-500 hover:text-indigo-400 flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : latestApps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-3">
                <Briefcase className="w-8 h-8 text-indigo-300" />
              </div>
              <p className="font-semibold text-slate-600 dark:text-slate-300 text-sm">No applications yet</p>
              <p className="text-slate-400 text-xs mt-1">Browse jobs and start applying!</p>
              <Link to="/student/jobs" className="mt-3 btn-primary text-xs py-2 px-4">
                Find Jobs <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {latestApps.map((app, i) => (
                <motion.div
                  key={app.application_id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 + i * 0.07 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/50"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{app.company_name}</p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                      {app.job_location && <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3" />{app.job_location}</span>}
                      {app.package && <span className="flex items-center gap-0.5 text-emerald-500 font-semibold"><IndianRupee className="w-3 h-3" />₹{app.package}L</span>}
                    </div>
                  </div>
                  <StatusChip status={app.status || 'pending'} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

      </div>

      {/* ── Quick action cards ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/student/jobs',         icon: Briefcase,     label: 'Browse Jobs',      desc: 'Explore open positions',        from: 'from-blue-500',    to2: 'to-cyan-500'    },
          { to: '/student/applications', icon: SendHorizonal, label: 'My Applications',  desc: 'Track your application status', from: 'from-indigo-500',  to2: 'to-violet-500'  },
          { to: '/student/placement',    icon: Trophy,        label: 'Placement Result', desc: 'View your placement details',   from: 'from-violet-500',  to2: 'to-purple-600'  },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.to}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.07 }}
              whileHover={{ y: -3 }}
            >
              <Link
                to={item.to}
                className="group card flex items-center gap-4 hover:shadow-xl dark:hover:shadow-black/30 transition-all duration-300 cursor-pointer block"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.from} ${item.to2}
                                flex items-center justify-center shadow-md shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-800 dark:text-white text-sm">{item.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all duration-200 shrink-0" />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default StudentDashboard;
