import { useState, useEffect } from 'react';
import { Save, Upload, Mail, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { fallbackProfile } from '../../services/mockData';

export default function AdminSettings() {
  const toast = useToast();
  const [profile, setProfile] = useState(fallbackProfile);
  const [inquiries, setInquiries] = useState([]);
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => {
        if (res.data?.data) setProfile(res.data.data);
      })
      .catch(() => {});

    api
      .get('/inquiries')
      .then((res) => {
        if (Array.isArray(res.data?.data)) setInquiries(res.data.data);
      })
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/profile', profile);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      toast.error('Please select a PDF or Word document');
      return;
    }
    const fd = new FormData();
    fd.append('resume', resumeFile);
    try {
      const res = await api.post('/profile/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Resume uploaded successfully');
      if (res.data?.data?.resumeUrl) {
        setProfile((p) => ({ ...p, resumeUrl: res.data.data.resumeUrl }));
      }
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload resume');
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      await api.delete(`/inquiries/${id}`);
      setInquiries((prev) => prev.filter((i) => i._id !== id));
      toast.success('Inquiry removed');
    } catch {
      toast.error('Failed to delete inquiry');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-[#102033]">Profile, Resume &amp; Inquiry Inbox</h1>
        <p className="text-sm text-[#4B5B6E]">Update your public Full-Stack Developer details and view messages.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Form */}
        <form onSubmit={handleProfileSave} className="lg:col-span-7 paper-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#102033]">Public Profile</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Name</label>
              <input
                type="text"
                value={profile.name || ''}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Email</label>
              <input
                type="email"
                value={profile.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Headline</label>
            <input
              type="text"
              value={profile.headline || ''}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">Bio</label>
            <textarea
              rows={3}
              value={profile.bio || ''}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">GitHub</label>
              <input
                type="url"
                value={profile.socialLinks?.github || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: { ...profile.socialLinks, github: e.target.value },
                  })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4B5B6E] uppercase mb-1">LinkedIn</label>
              <input
                type="url"
                value={profile.socialLinks?.linkedin || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: { ...profile.socialLinks, linkedin: e.target.value },
                  })
                }
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-navy text-sm">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Resume Upload */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleResumeUpload} className="paper-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#102033]">Resume Upload (Multer)</h2>
            <p className="text-xs text-[#556476]">
              Upload your latest PDF/DOCX resume. Stored locally via Multer for now.
            </p>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="input-field text-xs"
            />
            {profile.resumeUrl && (
              <p className="text-xs text-[#2A6049] font-mono truncate">
                Current: {profile.resumeUrl}
              </p>
            )}
            <button type="submit" className="btn-terracotta text-sm w-full">
              <Upload className="w-4 h-4" />
              Upload Resume
            </button>
          </form>

          {/* Inquiries */}
          <div className="paper-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#C65D3B]" />
              <h2 className="text-lg font-bold text-[#102033]">Visitor Inquiries</h2>
            </div>

            {inquiries.length === 0 ? (
              <p className="text-xs text-[#556476]">No inquiries yet.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-3.5 rounded-xl bg-[#F5F1E8] border border-[#E3DCCD] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#102033]">{inq.name}</span>
                      <button
                        onClick={() => handleDeleteInquiry(inq._id)}
                        className="text-[#556476] hover:text-[#C65D3B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs text-[#C65D3B] font-semibold">{inq.email} • {inq.intent}</div>
                    <p className="text-xs text-[#4B5B6E] leading-relaxed">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
