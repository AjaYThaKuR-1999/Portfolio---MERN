import { useState, useEffect, useCallback, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Upload,
  FileText,
  ExternalLink,
  CheckCircle2,
  User,
  Mail,
  Briefcase,
  MapPin,
  Camera,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../../components/common/BrandIcons';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { fallbackProfile } from '../../services/mockData';

const FIELD_INPUT_CLASS =
  'w-full rounded-xl bg-white border border-[#D6CCB8] focus:border-[#C65D3B] focus:ring-2 focus:ring-[#C65D3B]/15 focus:outline-none pl-9 pr-3.5 py-2.5 text-sm text-[#0D1B2A] placeholder:text-[#8A94A3] transition-all shadow-2xs';

export default function AdminProfile() {
  const { saveTick = 0, setSaving } = useOutletContext() || {};
  const toast = useToast();
  const [profile, setProfile] = useState(fallbackProfile);
  const [resumeFile, setResumeFile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [resumePreview, setResumePreview] = useState('');
  const lastSaveTick = useRef(saveTick);

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview('');
      return;
    }
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  useEffect(() => {
    if (!resumeFile) {
      setResumePreview('');
      return;
    }
    const url = URL.createObjectURL(resumeFile);
    setResumePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [resumeFile]);

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => {
        if (res.data?.data) {
          setProfile((prev) => ({
            ...prev,
            ...res.data.data,
            bio: res.data.data.bio || prev.bio,
            socialLinks: {
              ...prev.socialLinks,
              ...(res.data.data.socialLinks || {}),
            },
          }));
        }
      })
      .catch(() => {});
  }, []);

  const saveProfile = useCallback(async () => {
    setSaving?.(true);
    try {
      const res = await api.put('/profile', {
        name: profile.name,
        title: profile.title,
        email: profile.email,
        location: profile.location,
        bio: profile.bio,
        socialLinks: profile.socialLinks,
      });
      if (res.data?.data) {
        setProfile((prev) => ({ ...prev, ...res.data.data }));
      }
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving?.(false);
    }
  }, [profile, setSaving, toast]);

  useEffect(() => {
    if (saveTick !== lastSaveTick.current) {
      lastSaveTick.current = saveTick;
      saveProfile();
    }
  }, [saveTick, saveProfile]);

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      toast.error('Please select a PDF resume file');
      return;
    }
    const fd = new FormData();
    fd.append('resume', resumeFile);
    setUploading(true);
    try {
      const res = await api.post('/profile/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Resume uploaded to Backblaze B2');
      if (res.data?.data?.resumeUrl) {
        setProfile((p) => ({ ...p, resumeUrl: res.data.data.resumeUrl }));
      }
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) {
      toast.error('Please select an avatar image');
      return;
    }
    const fd = new FormData();
    fd.append('avatar', avatarFile);
    setUploadingAvatar(true);
    try {
      const res = await api.post('/profile/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Avatar uploaded to Backblaze B2');
      if (res.data?.data?.avatarUrl) {
        setProfile((p) => ({ ...p, avatarUrl: res.data.data.avatarUrl }));
      }
      setAvatarFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload avatar');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const activeAvatarSrc = avatarPreview || profile.avatarUrl;
  const activeResumeSrc = resumePreview || profile.resumeUrl;
  const bioLength = (profile.bio || '').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:h-[calc(100vh-144px)]">
      {/* Left 7 Cols: Avatar + Fields + Full-Height Bio */}
      <div className="lg:col-span-7 flex flex-col gap-4 h-full">
        {/* Top Row: Compact Avatar Preview Tile (left) + Name & Email stacked (right) */}
        <div className="flex flex-col sm:flex-row gap-4 items-stretch shrink-0">
          {/* Avatar Studio Tile */}
          <div className="sm:w-52 rounded-xl border border-[#D6CCB8] bg-white overflow-hidden flex flex-col justify-between shrink-0 shadow-2xs">
            <div className="flex-1 min-h-[116px] bg-[#EFE8DA]/50 flex items-center justify-center p-3 relative group">
              {activeAvatarSrc ? (
                <img
                  src={activeAvatarSrc}
                  alt={profile.name || 'Avatar'}
                  className="w-24 h-24 rounded-full object-cover border-2 border-[#C65D3B] shadow-xs"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#0D1B2A] border-2 border-[#C65D3B] flex items-center justify-center text-[#FAF7F0] font-black text-3xl">
                  {(profile.name || 'A')[0]}
                </div>
              )}

              <label
                title="Choose Avatar Photo"
                className="absolute inset-0 bg-[#0D1B2A]/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[#FAF7F0] text-[11px] font-bold cursor-pointer"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <Camera className="w-4 h-4 text-[#E89B7E]" />
                <span>{avatarFile ? 'Change' : 'Choose'}</span>
              </label>
            </div>

            <div className="bg-[#EFE8DA]/80 border-t border-[#D6CCB8] px-2.5 py-1.5 flex items-center justify-between gap-1.5">
              <span className="text-[10px] font-mono text-[#4B5B6E] truncate">
                {avatarFile ? avatarFile.name : 'Avatar'}
              </span>
              <button
                type="button"
                onClick={handleAvatarUpload}
                disabled={uploadingAvatar || !avatarFile}
                className="px-2 py-1 rounded-md bg-[#0D1B2A] hover:bg-[#C65D3B] text-[#FAF7F0] text-[10px] font-bold disabled:opacity-40 cursor-pointer transition-colors shrink-0"
              >
                {uploadingAvatar ? '...' : 'Upload'}
              </button>
            </div>
          </div>

          {/* Name & Email Stacked */}
          <div className="flex-1 flex flex-col justify-between gap-3.5">
            <div>
              <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-[#C65D3B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={profile.name || ''}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className={FIELD_INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#C65D3B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={profile.email || ''}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className={FIELD_INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Remaining 2 Rows of 2 Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
          <div>
            <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
              Title / Designation
            </label>
            <div className="relative">
              <Briefcase className="w-3.5 h-3.5 text-[#C65D3B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profile.title || ''}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
              Location
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[#C65D3B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profile.location || ''}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
              GitHub URL
            </label>
            <div className="relative">
              <GithubIcon className="w-3.5 h-3.5 text-[#0D1B2A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={profile.socialLinks?.github || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: { ...profile.socialLinks, github: e.target.value },
                  })
                }
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider mb-1.5">
              LinkedIn URL
            </label>
            <div className="relative">
              <LinkedinIcon className="w-3.5 h-3.5 text-[#C65D3B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={profile.socialLinks?.linkedin || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: { ...profile.socialLinks, linkedin: e.target.value },
                  })
                }
                className={FIELD_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        {/* Professional Bio filling remaining vertical space */}
        <div className="flex-1 flex flex-col min-h-[150px]">
          <div className="flex items-center justify-between mb-1.5 shrink-0">
            <label className="text-[11px] font-mono font-bold text-[#4B5B6E] uppercase tracking-wider">
              Professional Bio
            </label>
            <span className="text-[10px] font-mono text-[#6B7A8C]">
              {bioLength} chars
            </span>
          </div>
          <textarea
            value={profile.bio || ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="w-full flex-1 resize-none rounded-xl bg-white border border-[#D6CCB8] focus:border-[#C65D3B] focus:ring-2 focus:ring-[#C65D3B]/15 focus:outline-none p-4 leading-relaxed text-sm text-[#0D1B2A] placeholder:text-[#8A94A3] shadow-2xs transition-all"
            placeholder="Write your professional summary..."
          />
        </div>
      </div>

      {/* Right 5 Cols: Dedicated Full-Height Resume PDF Preview Frame */}
      <div className="lg:col-span-5 flex flex-col rounded-xl border border-[#D6CCB8] overflow-hidden bg-white h-full">
        <div className="bg-[#0D1B2A] px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#162940] border border-[#274160] flex items-center justify-center text-[#E89B7E]">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <div>
              <h2 className="text-xs font-extrabold text-[#FAF7F0] tracking-wide">
                Resume PDF
              </h2>
              {profile.resumeUrl ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#7CE0B8]">
                  <CheckCircle2 className="w-3 h-3" />
                  Live on Backblaze B2
                </span>
              ) : (
                <span className="text-[10px] font-mono text-[#C5D1DF]">
                  No resume uploaded
                </span>
              )}
            </div>
          </div>

          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#162940] hover:bg-[#C65D3B] border border-[#274160] hover:border-[#C65D3B] text-[11px] font-bold text-[#FAF7F0] transition-colors"
            >
              <span>Open</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <div className="flex-1 min-h-[260px] bg-[#EFE8DA]/45 flex items-center justify-center relative">
          {activeResumeSrc ? (
            <iframe
              src={`${activeResumeSrc}#toolbar=0&navpanes=0`}
              title="Resume PDF Preview"
              className="w-full h-full bg-white"
            />
          ) : (
            <div className="text-center px-6">
              <div className="w-12 h-12 rounded-2xl bg-[#FAF7F0] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B] mx-auto mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-[#0D1B2A]">
                No Resume PDF Uploaded
              </p>
              <p className="text-[11px] text-[#556476] mt-1">
                Select a PDF below to upload to Backblaze B2 and preview it here.
              </p>
            </div>
          )}
        </div>

        <div className="bg-[#EFE8DA]/80 border-t border-[#D6CCB8] p-3 flex items-center gap-2 shrink-0">
          <label className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FAF7F0] border border-[#C8BCA4] hover:border-[#0D1B2A] text-xs font-bold text-[#0D1B2A] truncate cursor-pointer text-center transition-colors">
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            {resumeFile ? resumeFile.name : 'Choose PDF (max 5 MB)'}
          </label>

          <button
            type="button"
            onClick={handleResumeUpload}
            disabled={uploading || !resumeFile}
            className="btn-terracotta text-xs py-2 px-4 shrink-0 disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
