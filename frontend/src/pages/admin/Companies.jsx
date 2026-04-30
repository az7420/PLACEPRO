import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { companiesApi } from '../../api/axios';
import { SkeletonRow, Pagination, Modal, EmptyState } from '../../components/ui';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: '', industry: '', location: '', hr_name: '' });
  const [saving, setSaving] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await companiesApi.getAll({ page, limit: 10, search });
      setCompanies(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, [page, search]);

  const openAdd = () => {
    setEditItem(null);
    setForm({ name: '', industry: '', location: '', hr_name: '' });
    setModal(true);
  };

  const openEdit = (c) => {
    setEditItem(c);
    setForm({ name: c.name || '', industry: c.industry || '', location: c.location || '', hr_name: c.hr_name || '' });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name) return toast.error('Company name is required');
    setSaving(true);
    try {
      if (editItem) {
        await companiesApi.update(editItem.company_id, form);
        toast.success('Company updated');
      } else {
        await companiesApi.create(form);
        toast.success('Company added');
      }
      setModal(false);
      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this company?')) return;
    try {
      await companiesApi.delete(id);
      toast.success('Company deleted');
      fetchCompanies();
    } catch {
      toast.error('Failed to delete company');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Companies</h2>
          <p className="text-sm text-slate-500 mt-0.5">Manage recruiting companies</p>
        </div>
        <button id="add-company-btn" onClick={openAdd} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Company
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          id="company-search"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search companies..."
          className="input-field pl-10"
        />
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Company Name</th>
                <th>Industry Type</th>
                <th>Location</th>
                <th>HR Contact</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={6} />)
                : companies.length === 0
                ? <tr><td colSpan={6}><EmptyState message="No companies found" icon={Building2} /></td></tr>
                : companies.map((c, i) => (
                  <motion.tr
                    key={c.company_id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-400 text-xs">{c.company_id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                        </div>
                        <span className="font-medium text-slate-800 dark:text-white">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs rounded-full">{c.industry || '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-sm">{c.location || '—'}</td>
                    <td className="px-4 py-3 text-slate-500 text-sm">{c.hr_name || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(c)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(c.company_id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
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

      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'Edit Company' : 'Add Company'}>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label">Company Name *</label>
            <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Infosys Ltd." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Industry Type</label>
              <input className="input-field" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="IT Services" />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input-field" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Bangalore" />
            </div>
          </div>
          <div>
            <label className="label">HR Contact Name</label>
            <input className="input-field" value={form.hr_name} onChange={e => setForm({ ...form, hr_name: e.target.value })} placeholder="HR Manager Name" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? 'Saving...' : editItem ? 'Update' : 'Add Company'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Companies;
