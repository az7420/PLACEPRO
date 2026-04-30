import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { placementsApi } from '../../api/axios';
import { SkeletonRow, Pagination, EmptyState } from '../../components/ui';

const Placements = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const res = await placementsApi.getAll({ page, limit: 10 });
      setPlacements(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch {
      toast.error('Failed to load placements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPlacements(); }, [page]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Placements</h2>
        <p className="text-sm text-slate-500 mt-0.5">All confirmed student placements</p>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Email</th>
                <th>Company</th>
                <th>Industry</th>
                <th>Job Location</th>
                <th>Package (LPA)</th>
                <th>Joining Date</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} cols={8} />)
                : placements.length === 0
                ? <tr><td colSpan={8}><EmptyState message="No placements recorded yet" icon={Award} /></td></tr>
                : placements.map((p, i) => (
                  <motion.tr key={p.placement_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 text-slate-400 text-xs">{p.placement_id}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">{p.student_name}</td>
                    <td className="px-4 py-3 text-slate-500 text-sm">{p.student_email}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{p.company_name}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs rounded-full">{p.industry || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-sm text-slate-500">
                        <MapPin className="w-3.5 h-3.5" /> {p.job_location || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">
                      {p.package ? `₹${p.package} LPA` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-sm">
                      {p.joining_date ? new Date(p.joining_date).toLocaleDateString('en-IN') : '—'}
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

export default Placements;
