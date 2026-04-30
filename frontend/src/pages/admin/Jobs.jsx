import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Briefcase, MapPin, IndianRupee, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobsApi, companiesApi } from '../../api/axios';
import { SkeletonRow, Pagination, Modal, EmptyState } from '../../components/ui';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ company_id: '', package: '', min_cgpa: '', job_location: '' });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await jobsApi.getAll({ page, limit: 10, search });
      setJobs(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch { toast.error('Failed to load jobs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, [page, search]);
  useEffect(() => {
    companiesApi.getAll({ limit: 100 }).then(r => setCompanies(r.data.data)).catch(() => {});
  }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ company_id: '', package: '', min_cgpa: '', job_location: '' });
    setModal(true);
  };

  const openEdit = (j) => {
    setEditItem(j);
    setForm({ company_id: j.company_id, package: j.package || '', min_cgpa: j.min_cgpa || '', job_location: j.job_location || '' });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.company_id) return toast.error('Please select a company');
    setSaving(true);
    try {
      if (editItem) {
        await jobsApi.update(editItem.job_id, form);
        toast.success('Job updated');
      } else {
        await jobsApi.create(form);
        toast.success('Job posted!');
      }
      setModal(false);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await jobsApi.delete(id);
      toast.success('Job deleted');
      fetchJobs();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Jobs</h2>
          <p className="text-sm text-slate-500 mt-0.5">Manage job postings</p>
        </div>
        <button id="add-job-btn" onClick={openAdd} className="btn-primary">
          <Plus className="w-4 h-4" /> Post Job
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input id="job-search" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by company or location..." className="input-field pl-10" />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Company</th>
                <th>Location</th>
                <th>Package (LPA)</th>
                <th>Min CGPA</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={6} />)
                : jobs.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No jobs posted yet" icon={Briefcase} /></td></tr>
                : jobs.map((j, i) => (
                  <motion.tr key={j.job_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 text-slate-400 text-xs">{j.job_id}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">{j.company_name}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-sm text-slate-500">
                        <MapPin className="w-3.5 h-3.5" /> {j.job_location || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">
                      {j.package ? `₹${j.package} LPA` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-sm text-slate-500">
                        <GraduationCap className="w-3.5 h-3.5" /> {j.min_cgpa ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(j)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(j.job_id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              }
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Job' : 'Post New Job'}>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label">Company *</label>
            <select className="input-field" value={form.company_id} onChange={e => setForm({ ...form, company_id: e.target.value })}>
              <option value="">Select company</option>
              {companies.map(c => <option key={c.company_id} value={c.company_id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Package (LPA)</label>
              <input className="input-field" type="number" step="0.01" value={form.package} onChange={e => setForm({ ...form, package: e.target.value })} placeholder="6.5" />
            </div>
            <div>
              <label className="label">Min CGPA</label>
              <input className="input-field" type="number" step="0.01" min="0" max="10" value={form.min_cgpa} onChange={e => setForm({ ...form, min_cgpa: e.target.value })} placeholder="7.5" />
            </div>
            <div>
              <label className="label">Job Location</label>
              <input className="input-field" value={form.job_location} onChange={e => setForm({ ...form, job_location: e.target.value })} placeholder="Bangalore" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editItem ? 'Update Job' : 'Post Job'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Jobs;
