import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Star, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { fallbackProjects } from '../../services/mockData';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Web Development',
  projectType: 'personal',
  technologies: '',
  githubUrl: '',
  liveUrl: '',
  featured: false,
  order: 0,
};

export default function AdminProjects() {
  const toast = useToast();
  const [projects, setProjects] = useState(fallbackProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadProjects = async () => {
    try {
      const res = await api.get('/projects');
      if (Array.isArray(res.data?.data)) setProjects(res.data.data);
    } catch {
      // keep fallback
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setLogoFile(null);
    setImageFiles([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      title: p.title || '',
      description: p.description || '',
      category: p.category || 'Web Development',
      projectType: p.projectType || 'personal',
      technologies: (p.technologies || []).join(', '),
      githubUrl: p.githubUrl || p.gitHubRepoLink || '',
      liveUrl: p.liveUrl || p.liveUrls?.[0]?.link || '',
      featured: !!p.featured,
      order: p.order ?? 0,
    });
    setLogoFile(null);
    setImageFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (logoFile) fd.append('logo', logoFile);
      Array.from(imageFiles).forEach((file) => fd.append('images', file));

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingId) {
        await api.put(`/projects/${editingId}`, fd, config);
        toast.success('Project updated');
      } else {
        await api.post('/projects', fd, config);
        toast.success('Project created');
      }
      setModalOpen(false);
      loadProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted');
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#102033]">Manage Projects</h1>
          <p className="text-sm text-[#4B5B6E]">Create, edit, reorder, or feature portfolio projects.</p>
        </div>
        <button onClick={openCreate} className="btn-navy text-sm">
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => (
          <div key={p._id} className="paper-card p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-mono text-[#C65D3B] font-bold uppercase">{p.category}</span>
                <div className="flex items-center gap-2">
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C65D3B] text-white text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-white" />
                      Featured
                    </span>
                  )}
                  <span className="text-xs font-mono text-[#556476]">Order: {p.order ?? 0}</span>
                </div>
              </div>
              <h3 className="text-lg font-bold text-[#102033]">{p.title}</h3>
              <p className="text-xs text-[#556476] line-clamp-2 mt-1">{p.description}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E3DCCD]">
              <span className="text-xs text-[#556476] uppercase font-semibold">{p.projectType}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEdit(p)}
                  className="p-2 rounded-lg bg-[#F5F1E8] border border-[#E3DCCD] text-[#102033] hover:border-[#102033] cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(p._id)}
                  className="p-2 rounded-lg bg-[#F5F1E8] border border-[#E3DCCD] text-[#C65D3B] hover:border-[#C65D3B] cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="paper-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[#102033]">
                {editingId ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-[#556476] hover:text-[#102033] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Web & Mobile App">Web &amp; Mobile App</option>
                    <option value="Backend Service & Algorithms">Backend Service &amp; Algorithms</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Type</label>
                  <select
                    value={form.projectType}
                    onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                    className="input-field"
                  >
                    <option value="personal">Personal</option>
                    <option value="professional">Professional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Description</label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">
                  Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  required
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  placeholder="React, Node.js, MongoDB, AWS"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">GitHub URL</label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Live URL</label>
                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Logo (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Screenshots (up to 5)</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setImageFiles(e.target.files || [])}
                    className="input-field text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#102033] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="rounded border-[#D4CBB8] text-[#C65D3B]"
                  />
                  Featured on Home Page
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#4B5B6E] font-semibold">Order:</span>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                    className="input-field w-20 py-1.5"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E3DCCD]">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-sand text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-navy text-sm">
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
