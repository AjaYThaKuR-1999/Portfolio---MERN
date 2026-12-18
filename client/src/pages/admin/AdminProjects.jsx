import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import {
  Plus,
  Star,
  X,
  ExternalLink,
  Briefcase,
  Code2,
  FolderGit2,
  Upload,
  Image as ImageIcon,
  ArrowUpRight,
  Camera,
  Eye,
  EyeOff,
  GripVertical,
} from 'lucide-react';
import { GithubIcon } from '../../components/common/BrandIcons';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Web Development',
  projectType: 'personal',
  technologies: '',
  gitHubRepoLink: '',
  liveUrls: [{ label: 'Live Demo', link: '' }],
  featured: false,
  isActive: true,
  order: 0,
};

export default function AdminProjects() {
  const { addProjectTick = 0, setProjectEditor } = useOutletContext() || {};
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [existingLogo, setExistingLogo] = useState('');
  const [existingImages, setExistingImages] = useState([]);
  const [logoFile, setLogoFile] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [techDraft, setTechDraft] = useState('');
  const [dragTechIdx, setDragTechIdx] = useState(null);
  const [saving, setSaving] = useState(false);
  const lastAddTick = useRef(addProjectTick);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects?all=true');
      if (Array.isArray(res.data?.data)) {
        setProjects(res.data.data);
      }
    } catch {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setExistingLogo('');
    setExistingImages([]);
    setLogoFile(null);
    setImageFiles([]);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (addProjectTick !== lastAddTick.current) {
      lastAddTick.current = addProjectTick;
      openCreate();
    }
  }, [addProjectTick]);

  const openEdit = (p) => {
    setEditingId(p._id);
    const existingLinks =
      Array.isArray(p.liveUrls) && p.liveUrls.length > 0
        ? p.liveUrls.map((u) => ({ label: u.label || '', link: u.link || '' }))
        : p.liveUrl
          ? [{ label: 'Live Demo', link: p.liveUrl }]
          : [{ label: 'Live Demo', link: '' }];

    setForm({
      title: p.title || '',
      description: p.description || '',
      category: p.category || 'Web Development',
      projectType: p.projectType || 'personal',
      technologies: (p.technologies || []).join(', '),
      gitHubRepoLink: p.gitHubRepoLink || p.githubUrl || '',
      liveUrls: existingLinks,
      featured: !!p.featured,
      isActive: p.isActive !== false,
      order: p.order ?? 0,
    });
    setExistingLogo(p.logo || '');
    setExistingImages(
      (p.images || []).filter((img) => img && img !== 'no-photo.jpg')
    );
    setLogoFile(null);
    setImageFiles([]);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logoPreviewUrl = useMemo(
    () => (logoFile ? URL.createObjectURL(logoFile) : ''),
    [logoFile]
  );
  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    };
  }, [logoPreviewUrl]);

  const imagePreviewUrls = useMemo(
    () =>
      imageFiles.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [imageFiles]
  );
  useEffect(() => {
    return () => {
      imagePreviewUrls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [imagePreviewUrls]);

  const saveProject = useCallback(async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Title and description are required');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('projectType', form.projectType);
      fd.append('technologies', form.technologies);
      fd.append('gitHubRepoLink', form.gitHubRepoLink);
      fd.append(
        'liveUrls',
        JSON.stringify(form.liveUrls.filter((u) => u.link?.trim()))
      );
      fd.append('featured', String(form.featured));
      fd.append('isActive', String(form.isActive));
      fd.append('order', String(form.order ?? 0));

      if (logoFile) fd.append('logo', logoFile);
      imageFiles.forEach((file) => fd.append('images', file));

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editingId) {
        await api.put(`/projects/${editingId}`, fd, config);
        toast.success('Project updated');
      } else {
        await api.post('/projects', fd, config);
        toast.success('Project created');
      }
      setEditorOpen(false);
      loadProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  }, [editingId, form, imageFiles, logoFile, toast]);

  const deleteCurrentProject = useCallback(async () => {
    if (!editingId) return;
    if (!window.confirm('Delete this project permanently?')) return;
    try {
      await api.delete(`/projects/${editingId}`);
      toast.success('Project deleted');
      setProjects((prev) => prev.filter((p) => p._id !== editingId));
      setEditorOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  }, [editingId, toast]);

  // Sync editor state into the sticky AdminLayout navbar
  useEffect(() => {
    if (!setProjectEditor) return;
    if (editorOpen) {
      setProjectEditor({
        active: true,
        title: form.title || (editingId ? 'Edit Project' : 'New Project'),
        isEditing: Boolean(editingId),
        saving,
        onBack: () => setEditorOpen(false),
        onSave: saveProject,
        onDelete: deleteCurrentProject,
      });
    } else {
      setProjectEditor(null);
    }
  }, [
    editorOpen,
    form.title,
    editingId,
    saving,
    saveProject,
    deleteCurrentProject,
    setProjectEditor,
  ]);

  useEffect(() => {
    return () => setProjectEditor?.(null);
  }, [setProjectEditor]);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (filterType === 'featured') return p.featured;
      if (filterType === 'professional') return p.projectType === 'professional';
      if (filterType === 'personal') return p.projectType === 'personal';
      return true;
    });
  }, [projects, filterType]);

  const parsedTechTags = useMemo(
    () =>
      form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [form.technologies]
  );

  const addLiveUrlRow = () => {
    setForm((prev) => ({
      ...prev,
      liveUrls: [...prev.liveUrls, { label: '', link: '' }],
    }));
  };

  const updateLiveUrlRow = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      liveUrls: prev.liveUrls.map((row, i) =>
        i === idx ? { ...row, [key]: value } : row
      ),
    }));
  };

  const removeLiveUrlRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      liveUrls:
        prev.liveUrls.length > 1
          ? prev.liveUrls.filter((_, i) => i !== idx)
          : [{ label: 'Live Demo', link: '' }],
    }));
  };

  // =====================================================================
  // FULL-SPACE PROJECT EDITOR VIEW (Actions & Title live in Top Navbar)
  // =====================================================================
  if (editorOpen) {
    const activeLogoSrc = logoPreviewUrl || existingLogo;

    return (
      <div className="space-y-6 pb-10">
        {/* Section 1: Project Identity, Logo, Publishing & Tech Stack */}
        <div className="paper-card p-6 border-t-[3px] border-t-[#0D1B2A] space-y-5">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0D1B2A] pb-2.5 border-b border-[#E3DCCD]">
            Project Identity &amp; Stack
          </h3>

          {/* Top Grid: 3 Rows x 2 Fields (Left 8 cols) + Full-Height Logo Tile (Right 4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left 8 Cols: 3 Rows of 2 Fields */}
            <div className="lg:col-span-8 space-y-4">
              {/* Row 1: Project Title | Display Order */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-9">
                  <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                    Project Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Peerscroller"
                    className="input-field text-base font-bold bg-white"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                    Order #
                  </label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) =>
                      setForm({ ...form, order: Number(e.target.value) })
                    }
                    className="input-field text-sm bg-white font-mono font-bold"
                  />
                </div>
              </div>

              {/* Row 2: Featured Status | Visibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                    <Star className="w-3 h-3 text-[#C65D3B]" />
                    Featured Status
                  </label>
                  <select
                    value={form.featured ? 'true' : 'false'}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.value === 'true' })
                    }
                    className="input-field text-sm bg-white font-semibold"
                  >
                    <option value="true">Featured on Home Page</option>
                    <option value="false">Standard (Not Featured)</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                    {form.isActive ? (
                      <Eye className="w-3 h-3 text-[#0D1B2A]" />
                    ) : (
                      <EyeOff className="w-3 h-3 text-[#556476]" />
                    )}
                    Visibility
                  </label>
                  <select
                    value={form.isActive ? 'true' : 'false'}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.value === 'true' })
                    }
                    className="input-field text-sm bg-white font-semibold"
                  >
                    <option value="true">Publicly Visible</option>
                    <option value="false">Hidden (Archived)</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Category | Project Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field text-sm bg-white"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Web & Mobile App">Web &amp; Mobile App</option>
                    <option value="Backend Service & Algorithms">
                      Backend Service &amp; Algorithms
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                    Project Type
                  </label>
                  <select
                    value={form.projectType}
                    onChange={(e) =>
                      setForm({ ...form, projectType: e.target.value })
                    }
                    className="input-field text-sm bg-white"
                  >
                    <option value="personal">Personal</option>
                    <option value="professional">Professional (Work)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Full-Height Project Logo Studio Tile */}
            <div className="lg:col-span-4 rounded-xl border border-[#D6CCB8] bg-white overflow-hidden flex flex-col justify-between shadow-2xs">
              <div className="flex-1 min-h-[160px] bg-[#0D1B2A] flex items-center justify-center p-5 relative group">
                {activeLogoSrc ? (
                  <img
                    src={activeLogoSrc}
                    alt="Logo preview"
                    className="max-h-36 max-w-full object-contain"
                  />
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-9 h-9 text-[#E89B7E]/60 mx-auto mb-1.5" />
                    <span className="text-[11px] font-mono text-[#C5D1DF]">
                      No Logo
                    </span>
                  </div>
                )}

                <label className="absolute inset-0 bg-[#0D1B2A]/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-[#FAF7F0] text-xs font-bold cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <Camera className="w-5 h-5 text-[#E89B7E]" />
                  <span>{logoFile ? 'Change Logo' : 'Upload Project Logo'}</span>
                </label>
              </div>

              <div className="bg-[#EFE8DA]/80 border-t border-[#D6CCB8] px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#4B5B6E] truncate">
                  {logoFile
                    ? logoFile.name
                    : existingLogo
                      ? 'Active Project Logo'
                      : 'Optional Brand Logo'}
                </span>
                <label className="text-xs font-bold text-[#C65D3B] hover:underline cursor-pointer shrink-0">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  Browse
                </label>
              </div>
            </div>
          </div>

          {/* Row 4: Draggable Interactive Tech Tag Builder */}
          <div className="pt-3 border-t border-[#E3DCCD]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider">
                Technologies Used ({parsedTechTags.length})
              </label>
              <span className="text-[10px] font-mono text-[#6B7A8C]">
                Drag pills to reorder • Type &amp; press Enter to add
              </span>
            </div>

            <div className="rounded-xl bg-white border border-[#D6CCB8] focus-within:border-[#C65D3B] focus-within:ring-2 focus-within:ring-[#C65D3B]/15 p-2.5 flex flex-wrap items-center gap-2 transition-all">
              {parsedTechTags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  draggable
                  onDragStart={() => setDragTechIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragTechIdx === null || dragTechIdx === idx) return;
                    const reordered = [...parsedTechTags];
                    const [moved] = reordered.splice(dragTechIdx, 1);
                    reordered.splice(idx, 0, moved);
                    setForm({ ...form, technologies: reordered.join(', ') });
                    setDragTechIdx(null);
                  }}
                  onDragEnd={() => setDragTechIdx(null)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D1B2A] text-[#FAF7F0] text-xs font-bold cursor-grab active:cursor-grabbing select-none transition-opacity ${
                    dragTechIdx === idx ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <GripVertical className="w-3 h-3 text-[#8A94A3]" />
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = parsedTechTags.filter((_, i) => i !== idx);
                      setForm({ ...form, technologies: next.join(', ') });
                    }}
                    className="text-[#E89B7E] hover:text-white cursor-pointer ml-0.5"
                    title={`Remove ${tag}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              <input
                type="text"
                value={techDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.includes(',')) {
                    const incoming = val
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (incoming.length > 0) {
                      const merged = [...new Set([...parsedTechTags, ...incoming])];
                      setForm({ ...form, technologies: merged.join(', ') });
                    }
                    setTechDraft('');
                  } else {
                    setTechDraft(val);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const trimmed = techDraft.trim();
                    if (trimmed) {
                      const merged = [...new Set([...parsedTechTags, trimmed])];
                      setForm({ ...form, technologies: merged.join(', ') });
                      setTechDraft('');
                    }
                  } else if (
                    e.key === 'Backspace' &&
                    !techDraft &&
                    parsedTechTags.length > 0
                  ) {
                    const next = parsedTechTags.slice(0, -1);
                    setForm({ ...form, technologies: next.join(', ') });
                  }
                }}
                placeholder={
                  parsedTechTags.length === 0
                    ? 'Add technologies (e.g. React, Node.js, MongoDB)...'
                    : 'Add another tech...'
                }
                className="flex-1 min-w-[180px] py-1 px-1.5 text-sm text-[#0D1B2A] placeholder:text-[#8A94A3] focus:outline-none bg-transparent"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Links & Repositories (Polished) */}
        <div className="paper-card p-6 border-t-[3px] border-t-[#0D1B2A] space-y-4">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#E3DCCD]">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0D1B2A]">
              Links &amp; Repositories
            </h3>
            <button
              type="button"
              onClick={addLiveUrlRow}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#EFE8DA] hover:bg-[#0D1B2A] border border-[#D6CCB8] hover:border-[#0D1B2A] text-xs font-bold text-[#0D1B2A] hover:text-[#FAF7F0] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#C65D3B]" />
              <span>Add Live Link</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5">
              <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                GitHub Repository URL
              </label>
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <GithubIcon className="w-4 h-4 text-[#0D1B2A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={form.gitHubRepoLink}
                    onChange={(e) =>
                      setForm({ ...form, gitHubRepoLink: e.target.value })
                    }
                    placeholder="https://github.com/..."
                    className="input-field pl-9 text-sm bg-white"
                  />
                </div>
                {form.gitHubRepoLink && (
                  <a
                    href={form.gitHubRepoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-[#EFE8DA] border border-[#D6CCB8] hover:border-[#0D1B2A] text-[#0D1B2A] transition-colors shrink-0"
                    title="Test GitHub Link"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider">
                Live Deployment URLs ({form.liveUrls.length})
              </label>
              {form.liveUrls.map((row, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-[#EFE8DA]/55 border border-[#D6CCB8] flex flex-wrap sm:flex-nowrap items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="Label (e.g. Admin)"
                    value={row.label}
                    onChange={(e) =>
                      updateLiveUrlRow(idx, 'label', e.target.value)
                    }
                    className="input-field sm:w-36 py-2 text-xs font-bold bg-white"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={row.link}
                    onChange={(e) =>
                      updateLiveUrlRow(idx, 'link', e.target.value)
                    }
                    className="input-field flex-1 py-2 text-xs bg-white"
                  />
                  {row.link && (
                    <a
                      href={row.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-white border border-[#D6CCB8] hover:border-[#C65D3B] text-[#C65D3B] transition-colors shrink-0"
                      title="Open URL"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeLiveUrlRow(idx)}
                    className="p-2 rounded-lg text-[#556476] hover:text-red-600 hover:bg-white transition-colors cursor-pointer shrink-0"
                    title="Remove link"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3 (2nd Last): Overview & Contributions (Deep, Minimal Internal Scroll) */}
        <div className="paper-card p-6 border-t-[3px] border-t-[#C65D3B] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E3DCCD]">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#C65D3B]">
                Overview &amp; Contributions
              </h3>
              <p className="text-[11px] text-[#556476] mt-0.5">
                Start with the overview paragraph, then add each contribution on a new line below.
              </p>
            </div>
            <span className="text-[11px] font-mono text-[#6B7A8C]">
              {(form.description || '').length} chars
            </span>
          </div>

          <textarea
            rows={18}
            required
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            placeholder="Write the project overview followed by your key contributions..."
            className="w-full min-h-[380px] rounded-xl bg-white border border-[#D6CCB8] focus:border-[#C65D3B] focus:ring-2 focus:ring-[#C65D3B]/15 focus:outline-none p-4 leading-relaxed text-sm text-[#0D1B2A] placeholder:text-[#8A94A3] transition-all"
          />
        </div>

        {/* Section 4 (Last): Full-Width Screenshots Gallery */}
        <div className="paper-card p-6 border-t-[3px] border-t-[#0D1B2A] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#E3DCCD]">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0D1B2A]">
                Screenshots Gallery (Backblaze B2)
              </h3>
              <p className="text-[11px] text-[#556476] mt-0.5">
                {imagePreviewUrls.length > 0
                  ? `${imagePreviewUrls.length} new screenshots ready to upload (replaces existing)`
                  : `${existingImages.length} screenshots currently saved`}
              </p>
            </div>

            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#C65D3B] text-[#FAF7F0] text-xs font-bold cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) =>
                  setImageFiles(Array.from(e.target.files || []).slice(0, 10))
                }
                className="hidden"
              />
              <Upload className="w-3.5 h-3.5" />
              <span>Choose Screenshots (up to 10)</span>
            </label>
          </div>

          {imagePreviewUrls.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {imagePreviewUrls.map((item, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-xl overflow-hidden border border-[#C65D3B]/40 bg-[#0D1B2A] h-44"
                >
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImageFiles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#0D1B2A]/85 text-white hover:bg-[#C65D3B] cursor-pointer"
                    title="Remove"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : existingImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {existingImages.map((src, idx) => (
                <div
                  key={idx}
                  className="rounded-xl overflow-hidden border border-[#D6CCB8] bg-[#0D1B2A] h-44"
                >
                  <img
                    src={src}
                    alt={`Screenshot ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <label className="block rounded-xl border-2 border-dashed border-[#C8BCA4] hover:border-[#C65D3B] bg-[#EFE8DA]/45 hover:bg-[#EFE8DA]/75 py-10 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) =>
                  setImageFiles(Array.from(e.target.files || []).slice(0, 10))
                }
                className="hidden"
              />
              <Upload className="w-7 h-7 text-[#C65D3B] mx-auto mb-2" />
              <div className="text-xs font-bold text-[#0D1B2A]">
                Click to upload project screenshots
              </div>
              <div className="text-[11px] text-[#556476] mt-0.5">
                PNG, JPG, or WebP (up to 10 images, max 5 MB each)
              </div>
            </label>
          )}
        </div>
      </div>
    );
  }

  // =====================================================================
  // PROJECTS LIST VIEW (Click card to open details/edit)
  // =====================================================================
  return (
    <div className="space-y-5">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF8F3] border border-[#E3DCCD]">
          {[
            { id: 'All', label: `All (${projects.length})` },
            {
              id: 'featured',
              label: `Featured (${projects.filter((p) => p.featured).length})`,
            },
            {
              id: 'professional',
              label: `Work (${projects.filter((p) => p.projectType === 'professional').length})`,
            },
            {
              id: 'personal',
              label: `Personal (${projects.filter((p) => p.projectType !== 'professional').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === tab.id
                  ? 'bg-[#0D1B2A] text-[#FAF7F0]'
                  : 'text-[#4B5B6E] hover:text-[#0D1B2A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-48 rounded-2xl bg-[#FAF8F3] border border-[#E3DCCD] animate-pulse"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="paper-card p-12 text-center">
          <FolderGit2 className="w-10 h-10 text-[#C65D3B] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#0D1B2A]">No projects found</h3>
          <p className="text-xs text-[#556476] mt-1">
            Click &ldquo;Add Project&rdquo; in the top bar to create one.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((p) => (
            <div
              key={p._id}
              onClick={() => openEdit(p)}
              className={`group paper-card p-5 border-t-[3px] ${
                p.featured ? 'border-t-[#C65D3B]' : 'border-t-[#0D1B2A]'
              } flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:border-[#C65D3B]/60 transition-all duration-200 cursor-pointer`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#0D1B2A] text-[#FAF7F0] text-[10px] font-bold uppercase tracking-wider">
                      {p.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[10px] font-bold uppercase text-[#0D1B2A]">
                      {p.projectType === 'professional' ? (
                        <Briefcase className="w-2.5 h-2.5 text-[#C65D3B]" />
                      ) : (
                        <Code2 className="w-2.5 h-2.5 text-[#C65D3B]" />
                      )}
                      {p.projectType === 'professional' ? 'Work' : 'Personal'}
                    </span>
                    {p.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C65D3B] text-white text-[10px] font-bold uppercase">
                        <Star className="w-2.5 h-2.5 fill-white" />
                        Featured
                      </span>
                    )}
                    {p.isActive === false && (
                      <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                        Hidden
                      </span>
                    )}
                  </div>

                  {/* Prominent Order Badge */}
                  <span className="px-2.5 py-1 rounded-lg bg-[#0D1B2A] text-[#E89B7E] font-mono text-xs font-black tracking-wide shrink-0">
                    Order #{p.order ?? 0}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-[#0D1B2A] group-hover:text-[#C65D3B] transition-colors leading-snug">
                  {p.title}
                </h3>
                <p className="text-xs text-[#4B5B6E] line-clamp-2 mt-1 leading-relaxed">
                  {p.description}
                </p>

                {(p.technologies || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.technologies.slice(0, 5).map((t, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-[#EFE8DA] border border-[#D6CCB8] text-[10px] font-bold text-[#0D1B2A]"
                      >
                        {t}
                      </span>
                    ))}
                    {p.technologies.length > 5 && (
                      <span className="text-[10px] font-mono text-[#556476] px-1">
                        +{p.technologies.length - 5}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E3DCCD]">
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-3 text-xs font-semibold text-[#556476]"
                >
                  <Link
                    to={`/projects/${p._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 hover:text-[#C65D3B] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Live Page</span>
                  </Link>
                  {(p.gitHubRepoLink || p.githubUrl) && (
                    <a
                      href={p.gitHubRepoLink || p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#0D1B2A] transition-colors"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>Repo</span>
                    </a>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C65D3B] group-hover:translate-x-0.5 transition-transform">
                  <span>Open Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
