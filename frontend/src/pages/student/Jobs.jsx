import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, MapPin, IndianRupee, GraduationCap, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobsApi, applicationsApi } from '../../api/axios';
import { SkeletonCard, Pagination, EmptyState } from '../../components/ui';

const StudentJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [applying, setApplying] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await jobsApi.getAll({ page, limit: 9, search });
      setJobs(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const res = await applicationsApi.getMine();
      const applied = new Set(res.data.data.map(a => a.job_id));
      setAppliedJobs(applied);
    } catch {}
  };

  useEffect(() => { fetchJobs(); }, [page, search]);
  useEffect(() => { fetchMyApplications(); }, []);

  const handleApply = async (jobId) => {
    if (appliedJobs.has(jobId)) return toast('Already applied!', { icon: 'ℹ️' });
    setApplying(jobId);
    try {
      await applicationsApi.apply(jobId);
      setAppliedJobs(prev => new Set([...prev, jobId]));
      toast.success('Application submitted! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Browse Jobs</h2>
        <p className="text-sm text-slate-500 mt-0.5">Find and apply to your dream placement</p>
      </div>

      <div className="relative max-w-sm">
        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id="job-search-student"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by company or location..."
          className="input-field pl-10"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState message="No jobs available right now" icon={Briefcase} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {jobs.map((job, i) => {
            const isApplied = appliedJobs.has(job.job_id);
            return (
              <motion.div
                key={job.job_id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card hover:shadow-lg transition-shadow duration-300 flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs rounded-full font-semibold">
                    {job.industry || 'IT'}
                  </span>
                </div>

                <h3 className="font-semibold text-slate-800 dark:text-white text-base">
                  Opportunity at {job.company_name}
                </h3>
                <p className="text-sm text-slate-400 mt-0.5">Job #{job.job_id}</p>

                <div className="mt-3 space-y-1.5 flex-1">
                  {job.job_location && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin className="w-3.5 h-3.5 shrink-0" /> {job.job_location}
                    </div>
                  )}
                  {job.package && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400">
                      <IndianRupee className="w-3.5 h-3.5 shrink-0" /> ₹{job.package} LPA
                    </div>
                  )}
                  {job.min_cgpa && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" /> Min CGPA: {job.min_cgpa}
                    </div>
                  )}
                </div>

                <button
                  id={`apply-job-${job.job_id}`}
                  onClick={() => handleApply(job.job_id)}
                  disabled={isApplied || applying === job.job_id}
                  className={`mt-4 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200 w-full ${
                    isApplied
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 cursor-default'
                      : 'btn-primary'
                  }`}
                >
                  {applying === job.job_id ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : isApplied ? (
                    '✓ Applied'
                  ) : (
                    <><Send className="w-4 h-4" /> Apply Now</>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default StudentJobs;
