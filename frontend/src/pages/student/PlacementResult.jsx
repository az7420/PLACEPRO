import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Building2, MapPin, IndianRupee, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { placementsApi } from '../../api/axios';
import { Spinner } from '../../components/ui';

const PlacementResult = () => {
  const [placement, setPlacement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    placementsApi.getMine()
      .then(res => setPlacement(res.data.data))
      .catch(() => toast.error('Failed to load placement info'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  if (!placement) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg mx-auto py-16 text-center">
        <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-5">
          <Trophy className="w-12 h-12 text-slate-300 dark:text-slate-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Not Placed Yet</h2>
        <p className="text-slate-500">Keep applying and attending interviews. Your placement is on the way!</p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {['Apply to Jobs', 'Clear Interviews', 'Get Placed 🎉'].map((step, i) => (
            <div key={step} className="card text-center py-4">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-primary-600 dark:text-primary-400 font-bold text-sm">{i + 1}</span>
              </div>
              <p className="text-xs text-slate-500">{step}</p>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl space-y-6">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-600 p-8 text-white">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-12 translate-x-12"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-8 -translate-x-8"></div>
        <div className="relative flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <Trophy className="w-8 h-8 text-yellow-300" />
          </div>
          <div>
            <p className="text-white/70 text-sm font-medium uppercase tracking-wide">Congratulations!</p>
            <h2 className="text-2xl font-bold mt-0.5">You've Been Placed! 🎉</h2>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="card">
        <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-5">Placement Details</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Building2, label: 'Company', value: placement.company_name, color: 'blue' },
            { icon: MapPin, label: 'Job Location', value: placement.job_location || '—', color: 'purple' },
            { icon: IndianRupee, label: 'Package', value: placement.package ? `₹${placement.package} LPA` : '—', color: 'green' },
            { icon: Calendar, label: 'Joining Date', value: placement.joining_date ? new Date(placement.joining_date).toLocaleDateString('en-IN') : '—', color: 'amber' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className={`p-4 bg-${color}-50 dark:bg-${color}-900/10 rounded-xl border border-${color}-100 dark:border-${color}-800/30`}>
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 text-${color}-600 dark:text-${color}-400`} />
                <p className={`text-xs font-medium text-${color}-600 dark:text-${color}-400`}>{label}</p>
              </div>
              <p className="font-semibold text-slate-800 dark:text-white">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default PlacementResult;
