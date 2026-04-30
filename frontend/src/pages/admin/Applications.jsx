import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationsApi } from '../../api/axios';
import { SkeletonRow, Pagination, EmptyState, StatusBadge } from '../../components/ui';

const STATUSES = ['pending', 'shortlisted', 'rejected', 'offered', 'placed'];

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updating, setUpdating] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.getAll({ page, limit: 10, search });
      setApplications(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, [page, search]);

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdating(applicationId);
    try {
      await applicationsApi.updateStatus(applicationId, newStatus);
      toast.success(`Status updated to "${newStatus}"`);
      setApplications(prev =>
        prev.map(a => a.application_id === applicationId ? { ...a, status: newStatus } : a)
      );
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Applications</h2>
        <p className="text-sm text-slate-500 mt-0.5">Review and manage all job applications</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id="application-search"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by student or company..."
          className="input-field pl-10"
        />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Company</th>
                <th>Location</th>
                <th>Package</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} cols={8} />)
                : applications.length === 0
                ? <tr><td colSpan={8}><EmptyState message="No applications yet" icon={FileText} /></td></tr>
                : applications.map((a, i) => (
                  <motion.tr key={a.application_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 text-slate-400 text-xs">{a.application_id}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">{a.student_name}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{a.company_name}</td>
                    <td className="px-4 py-3 text-slate-500 text-sm">{a.job_location || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">
                      {a.package ? `₹${a.package} LPA` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-sm">
                      {a.application_date ? new Date(a.application_date).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status || 'pending'}
                        onChange={e => handleStatusChange(a.application_id, e.target.value)}
                        disabled={updating === a.application_id}
                        className="text-xs px-2 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 cursor-pointer"
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                  </motion.tr>
                ))
              }
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default Applications;
