import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { fallbackExperience } from '../../services/mockData';

const EMPTY_FORM = {
  role: '',
  company: '',
  location: '',
  employmentType: 'Full-time',
  startDate: '',
  endDate: '',
  isCurrent: false,
  highlights: '',
  technologies: '',
  order: 0,
};

export default function AdminExperience() {
  const toast = useToast();
  const [experiences, setExperiences] = useState(fallbackExperience);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadExperience = async () => {
    try {
      const res = await api.get('/experience');
      if (Array.isArray(res.data?.data)) setExperiences(res.data.data);
    } catch {
      // keep fallback
    }
  };

  useEffect(() => {
    loadExperience();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setEditingId(exp._id);
    setForm({
      role: exp.role || '',
      company: exp.company || '',
      location: exp.location || '',
      employmentType: exp.employmentType || 'Full-time',
      startDate: exp.startDate || '',
      endDate: exp.endDate || '',
      isCurrent: !!exp.isCurrent,
      highlights: (exp.highlights || []).join('\n'),
      technologies: (exp.technologies || []).join(', '),
      order: exp.order ?? 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      highlights: form.highlights
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean),
      technologies: form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await api.put(`/experience/${editingId}`, payload);
        toast.success('Experience updated');
      } else {
        await api.post('/experience', payload);
        toast.success('Experience added');
      }
      setModalOpen(false);
      loadExperience();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save experience');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience entry?')) return;
    try {
      await api.delete(`/experience/${id}`);
      toast.success('Experience deleted');
      setExperiences((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete experience');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#102033]">Manage Experience</h1>
          <p className="text-sm text-[#4B5B6E]">Dynamically update your career timeline.</p>
        </div>
        <button onClick={openCreate} className="btn-navy text-sm">
          <Plus className="w-4 h-4" />
          Add Experience
        </button>
      </div>

      <div className="space-y-4">
        {experiences.map((exp) => (
          <div key={exp._id} className="paper-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-[#102033]">{exp.role}</h3>
                {exp.isCurrent && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C65D3B]/15 text-[#C65D3B] text-[10px] font-bold uppercase">
                    Current
                  </span>
                )}
              </div>
              <p className="text-sm text-[#C65D3B] font-semibold">{exp.company}</p>
              <p className="text-xs text-[#556476] mt-1">
                {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate} • {exp.location}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => openEdit(exp)}
                className="p-2 rounded-lg bg-[#F5F1E8] border border-[#E3DCCD] text-[#102033] hover:border-[#102033] cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(exp._id)}
                className="p-2 rounded-lg bg-[#F5F1E8] border border-[#E3DCCD] text-[#C65D3B] hover:border-[#C65D3B] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="paper-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#102033]">
                {editingId ? 'Edit Experience' : 'Add Experience'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-[#556476] hover:text-[#102033] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Role / Title</label>
                  <input
                    type="text"
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Remote / India"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Employment Type</label>
                  <select
                    value={form.employmentType}
                    onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                    className="input-field"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Freelance">Freelance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Start (YYYY-MM)</label>
                  <input
                    type="text"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    placeholder="2024-06"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">End (YYYY-MM)</label>
                  <input
                    type="text"
                    disabled={form.isCurrent}
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    placeholder="2025-01"
                    className="input-field disabled:opacity-40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Order</label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                    className="input-field"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#102033] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isCurrent}
                  onChange={(e) => setForm({ ...form, isCurrent: e.target.checked })}
                  className="rounded border-[#D4CBB8] text-[#C65D3B]"
                />
                Currently working here
              </label>

              <div>
                <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">
                  Key Highlights (one per line)
                </label>
                <textarea
                  rows={4}
                  value={form.highlights}
                  onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E3DCCD]">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-sand text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-navy text-sm">
                  {saving ? 'Saving...' : 'Save Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
