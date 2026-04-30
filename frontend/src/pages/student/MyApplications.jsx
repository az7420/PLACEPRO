import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SendHorizonal, CheckCircle, Clock, XCircle, Building2, MapPin, IndianRupee } from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationsApi } from '../../api/axios';
import { Spinner, EmptyState, StatusBadge } from '../../components/ui';

const statusIcons = {
  pending: <Clock className="w-4 h-4 text-yellow-500" />,
  shortlisted: <CheckCircle className="w-4 h-4 text-blue-500" />,
  offered: <CheckCircle className="w-4 h-4 text-green-500" />,
  placed: <CheckCircle className="w-4 h-4 text-purple-500" />,
  rejected: <XCircle className="w-4 h-4 text-red-400" />,
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationsApi.getMine()
      .then(res => setApplications(res.data.data))
      .catch(() => toast.error('Failed to load applications'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">My Applications</h2>
        <p className="text-sm text-slate-500 mt-0.5">Track the status of your job applications</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState message="You haven't applied to any jobs yet" icon={SendHorizonal} />
      ) : (
        <div className="space-y-3">
          {applications.map((app, i) => (
            <motion.div
              key={app.application_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="card hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-white text-base">
                      {app.company_name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap text-xs text-slate-400">
                      {app.job_location && (
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{app.job_location}</span>
                      )}
                      {app.package && (
                        <span className="flex items-center gap-1 font-semibold text-green-600 dark:text-green-400">
                          <IndianRupee className="w-3 h-3" />₹{app.package} LPA
                        </span>
                      )}
                      <span>Applied: {app.application_date ? new Date(app.application_date).toLocaleDateString('en-IN') : '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {statusIcons[app.status] || statusIcons.pending}
                    <StatusBadge status={app.status || 'pending'} />
                  </div>
                  {app.status_updated_at && (
                    <p className="text-xs text-slate-400">
                      Updated: {new Date(app.status_updated_at).toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>
              </div>

              {/* Status Progress */}
              <div className="mt-4">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {['pending', 'shortlisted', 'offered', 'placed'].map((step, idx) => {
                    const steps = ['pending', 'shortlisted', 'offered', 'placed'];
                    const currentIdx = steps.indexOf(app.status || 'pending');
                    const isRejected = app.status === 'rejected';
                    const isActive = idx <= currentIdx && !isRejected;
                    const isCurrent = idx === currentIdx && !isRejected;
                    return (
                      <div key={step} className="flex items-center gap-1.5 shrink-0">
                        <div className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                          isCurrent ? 'bg-primary-600 text-white shadow-md shadow-primary-600/30' :
                          isActive ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' :
                          'bg-slate-100 text-slate-400 dark:bg-slate-700'
                        }`}>
                          {isActive && !isCurrent ? '✓ ' : ''}{step.charAt(0).toUpperCase() + step.slice(1)}
                        </div>
                        {idx < 3 && <div className={`w-6 h-0.5 rounded-full ${isActive ? 'bg-primary-400' : 'bg-slate-200 dark:bg-slate-700'}`}></div>}
                      </div>
                    );
                  })}
                  {app.status === 'rejected' && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">✕ Rejected</span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
