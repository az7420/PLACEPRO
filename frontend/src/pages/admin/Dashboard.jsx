import { useEffect, useState, useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring, animate } from 'framer-motion';
import { Users, Building2, Briefcase, Award, TrendingUp, CheckCircle, Clock, XCircle, Star, Zap } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadialBarChart, RadialBar, Cell
} from 'recharts';
import { placementsApi } from '../../api/axios';

// ── Animated counter hook ────────────────────────────────────────────────────
const AnimatedNumber = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value && value !== 0) return;
    const controls = animate(0, Number(value), {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: v => setDisplay(Math.floor(v)),
    });
    return controls.stop;
  }, [value]);
  return <span>{display}</span>;
};

// ── Gradient stat card ────────────────────────────────────────────────────────
const GradientStatCard = ({ label, value, icon: Icon, gradient, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    whileHover={{ y: -4, scale: 1.02 }}
    className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-lg cursor-default ${gradient}`}
  >
    {/* Background glow circles */}
    <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl" />
    <div className="absolute -bottom-6 -left-2 w-20 h-20 bg-white/5 rounded-full blur-lg" />

    <div className="relative">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-1 bg-white/15 rounded-full px-2 py-0.5 text-xs font-medium">
          <TrendingUp className="w-3 h-3" /> Live
        </div>
      </div>
      <div className="text-3xl font-bold tracking-tight mt-1">
        <AnimatedNumber value={value ?? 0} />
      </div>
      <p className="text-white/70 text-sm mt-0.5">{label}</p>
    </div>
  </motion.div>
);

// ── Status progress row ───────────────────────────────────────────────────────
const STATUS_META = {
  pending:     { color: '#f59e0b', icon: Clock,        label: 'Pending'     },
  shortlisted: { color: '#6366f1', icon: Star,         label: 'Shortlisted' },
  offered:     { color: '#10b981', icon: Zap,          label: 'Offered'     },
  placed:      { color: '#8b5cf6', icon: CheckCircle,  label: 'Placed'      },
  rejected:    { color: '#ef4444', icon: XCircle,      label: 'Rejected'    },
};

const StatusBar = ({ name, value, total, delay }) => {
  const meta = STATUS_META[name] || { color: '#64748b', icon: Clock, label: name };
  const pct = total ? Math.round((value / total) * 100) : 0;
  const Icon = meta.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center gap-3"
    >
      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: meta.color + '20' }}>
        <Icon className="w-4 h-4" style={{ color: meta.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between mb-1">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300 capitalize">{meta.label}</span>
          <span className="text-xs font-bold" style={{ color: meta.color }}>{value} · {pct}%</span>
        </div>
        <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ delay: delay + 0.2, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${meta.color}99, ${meta.color})` }}
          />
        </div>
      </div>
    </motion.div>
  );
};

// ── Custom tooltip for area chart ─────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 shadow-xl">
      <p className="text-slate-400 text-[11px] mb-1">{label}</p>
      <p className="text-white font-bold text-sm">{payload[0].value} placed</p>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    placementsApi.getDashboardStats()
      .then(res => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const appStatusData = stats?.applicationStatus ?? [];
  const totalApplications = appStatusData.reduce((s, d) => s + (d.value || 0), 0);
  const trendData = (stats?.placementTrend ?? []).map(d => ({ ...d, Placements: d.count }));
  const hasTrend = trendData.length > 0;

  const gradients = [
    'bg-gradient-to-br from-violet-600 to-indigo-700',
    'bg-gradient-to-br from-blue-500  to-cyan-600',
    'bg-gradient-to-br from-fuchsia-500 to-purple-700',
    'bg-gradient-to-br from-emerald-500 to-teal-600',
  ];

  const statCards = [
    { label: 'Total Students',   value: stats?.totalStudents,   icon: Users,     gradient: gradients[0] },
    { label: 'Total Companies',  value: stats?.totalCompanies,  icon: Building2, gradient: gradients[1] },
    { label: 'Total Jobs',       value: stats?.totalJobs,       icon: Briefcase, gradient: gradients[2] },
    { label: 'Total Placements', value: stats?.totalPlacements, icon: Award,     gradient: gradients[3] },
  ];

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div>
        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-slate-800 dark:text-white"
        >
          Welcome back, Admin 👋
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-slate-500 mt-1 text-sm"
        >
          Here's your real-time placement overview
        </motion.p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
          ))
          : statCards.map((card, i) => (
            <GradientStatCard key={card.label} {...card} delay={i * 0.08} />
          ))
        }
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* ── Application Status Breakdown (3/5 width) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="lg:col-span-3 card relative overflow-hidden"
        >
          {/* Decorative top bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 rounded-t-2xl" />

          <div className="flex items-center justify-between mb-6 pt-1">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-white">Application Status</h3>
              <p className="text-xs text-slate-400 mt-0.5">{totalApplications} total applications</p>
            </div>
            {totalApplications > 0 && (
              <div className="flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-semibold">
                <Zap className="w-3 h-3" /> Live
              </div>
            )}
          </div>

          {appStatusData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-300 dark:text-slate-600">
              <Briefcase className="w-12 h-12 mb-3 opacity-50" />
              <p className="text-sm">No applications yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appStatusData.map((item, i) => (
                <StatusBar
                  key={item.name}
                  name={item.name}
                  value={item.value}
                  total={totalApplications}
                  delay={0.45 + i * 0.08}
                />
              ))}
            </div>
          )}

          {/* Summary pills */}
          {appStatusData.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700 flex flex-wrap gap-2">
              {appStatusData.map(item => {
                const meta = STATUS_META[item.name] || { color: '#64748b' };
                return (
                  <div key={item.name} className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 rounded-full px-3 py-1">
                    <div className="w-2 h-2 rounded-full" style={{ background: meta.color }} />
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 capitalize">
                      {item.name}: {item.value}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* ── Placement Trend (2/5 width) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="lg:col-span-2 card relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-t-2xl" />

          <div className="pt-1 mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-white">Placement Trend</h3>
            <p className="text-xs text-slate-400 mt-0.5">All-time placements by month</p>
          </div>

          {!hasTrend ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-300 dark:text-slate-600">
              <Award className="w-12 h-12 mb-3 opacity-50" />
              <p className="text-sm text-center">No placements yet</p>
              <p className="text-xs text-center mt-1">Mark applications as "placed" to see data</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trendData} margin={{ top: 5, right: 5, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="placementGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f020" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  fill="url(#placementGrad)"
                  dot={{ fill: '#8b5cf6', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
