import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, MapPin, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { studentsApi } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../../components/ui';

const Profile = () => {
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!user?.studentId) return setLoading(false);
    studentsApi.getById(user.studentId).then(res => {
      setStudent(res.data.data);
      setForm(res.data.data);
    }).catch(() => toast.error('Failed to load profile'))
    .finally(() => setLoading(false));
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await studentsApi.update(user.studentId, {
        name: form.name,
        phone: form.phone,
        address: form.address,
      });
      setStudent({ ...student, ...form });
      toast.success('Profile updated!');
      setEditing(false);
    } catch {
      toast.error('Failed to update profile');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>;
  if (!student) return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <User className="w-12 h-12 mb-3 opacity-40" />
      <p>Profile not found. Contact admin.</p>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl space-y-6">
      {/* Header Card */}
      <div className="card flex items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-primary-600/30 shrink-0">
          {student.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{student.name}</h2>
          <p className="text-slate-500">{student.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="px-2.5 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-xs rounded-full font-medium capitalize">
              {student.role || 'student'}
            </span>
          </div>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className={editing ? 'btn-secondary' : 'btn-primary'}
        >
          {editing ? 'Cancel' : <><User className="w-4 h-4" /> Edit Profile</>}
        </button>
      </div>

      {/* Info / Edit */}
      <div className="card">
        <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-5">Personal Information</h3>
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input-field" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 ..." />
            </div>
            <div>
              <label className="label">Address</label>
              <input className="input-field" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="City, State" />
            </div>
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {[
              { icon: User, label: 'Full Name', value: student.name },
              { icon: User, label: 'Email', value: student.email },
              { icon: Phone, label: 'Phone', value: student.phone || '—' },
              { icon: MapPin, label: 'Address', value: student.address || '—' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="text-sm font-medium text-slate-800 dark:text-white mt-0.5">{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Skills */}
      {student.skills?.length > 0 && (
        <div className="card">
          <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-4">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {student.skills.map(s => (
              <span key={s.skill_id} className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-sm rounded-full border border-primary-100 dark:border-primary-800">
                {s.skill_name}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Profile;
