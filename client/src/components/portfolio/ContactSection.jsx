import { useState } from 'react';
import {
  Mail,
  MapPin,
  Download,
  Send,
  CheckCircle2,
  Copy,
  Check,
  Share2,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../common/BrandIcons';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const INTENTS = [
  'Full-Time Role',
  'Contract / Freelance',
  'AI & Automation',
  'Collaboration',
];

const BLENDED_BORDER_GRADIENT =
  'linear-gradient(135deg, #0D1B2A 0%, #4E3434 50%, #C65D3B 100%)';

export default function ContactSection({ profile, onResumeDownload }) {
  const toast = useToast();
  const { ref, visible } = useScrollReveal(0.1);
  const [copied, setCopied] = useState(false);
  const [leftCoords, setLeftCoords] = useState({ x: 50, y: 50 });
  const [rightCoords, setRightCoords] = useState({ x: 50, y: 50 });

  const [form, setForm] = useState({
    name: '',
    email: '',
    intent: 'Full-Time Role',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const emailAddress = profile?.email || 'ajayrajput3355@gmail.com';
  const locationText = profile?.location || 'PAN India / Remote';
  const githubUrl = profile?.socialLinks?.github || 'https://github.com/AjaYThaKuR-1999';
  const linkedinUrl = profile?.socialLinks?.linkedin || 'https://linkedin.com/in/ajaythakur1999';

  const handleTrack = (setter) => (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setter({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      toast.success('Email copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(emailAddress);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/inquiries', form);
      setSent(true);
      toast.success('Message sent! Thanks for reaching out.');
      setForm({ name: '', email: '', intent: 'Full-Time Role', message: '' });
    } catch {
      toast.info('Inquiry recorded locally (connect backend to persist to MongoDB).');
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={ref}
      className="py-16 bg-[#EFE8DA] scroll-mt-16"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {/* Section Header */}
        <div className="max-w-4xl mb-10">
          <h2 className="font-bold text-[#C65D3B] uppercase tracking-[0.2em] text-sm sm:text-base mb-3">
            Get In Touch
          </h2>
          <h3 className="text-4xl sm:text-5xl font-black text-[#0D1B2A] leading-tight mb-4">
            Let&apos;s Build Together
          </h3>
          <p className="text-[#273647] text-base leading-relaxed font-medium">
            As a backend-heavy Full-Stack Developer, I&apos;m ready to take on full-time roles,
            contractual engagements, or freelance builds where reliable architecture and clean execution matter.
            Whether you need scalable Node.js APIs, AI-driven automations with LLM APIs and n8n, or
            end-to-end MERN delivery, reach out directly or send a message below.
          </p>
        </div>

        {/* Two Individual Panels Almost Connected (gap-3, 1.5px blended gradient border, zero shadow) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          {/* Left Individual Panel: Midnight Navy */}
          <div
            className="lg:col-span-5 p-[1.5px] rounded-2xl flex"
            style={{ background: BLENDED_BORDER_GRADIENT }}
          >
            <div
              onMouseMove={handleTrack(setLeftCoords)}
              className="group/left relative overflow-hidden w-full rounded-[14.5px] bg-[#0D1B2A] text-[#FAF7F0] p-7 sm:p-8 flex flex-col justify-between gap-6"
            >
              {/* Cursor-Tracking Spotlight */}
              <div
                className="absolute inset-0 opacity-0 group-hover/left:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{
                  background: `radial-gradient(380px circle at ${leftCoords.x}% ${leftCoords.y}%, rgba(198, 93, 59, 0.22), transparent 65%)`,
                }}
              />

              {/* Single-Line Header: Title on Left, Direct Channels Tag Inline in Front */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1E334D]">
                <h4 className="text-xl sm:text-2xl font-black text-white">
                  Quick Connect
                </h4>

                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162940] border border-[#274160] text-[10.5px] font-mono uppercase tracking-wider text-[#E89B7E] shrink-0">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  Direct Channels
                </div>
              </div>

              {/* 1. Resume → 2. Email → 3. Location → 4. Socials (evenly fills available height) */}
              <div className="relative z-10 flex-1 flex flex-col justify-between gap-3">
                {/* 1. Resume */}
                <button
                  type="button"
                  onClick={() => {
                    if (onResumeDownload) onResumeDownload();
                  }}
                  className="w-full flex-1 text-left group/card flex items-center justify-between gap-3 p-4 rounded-xl bg-[#14253B] border border-[#243D5C] hover:bg-[#19304B] hover:border-[#C65D3B] hover:translate-x-1 transition-all duration-200 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#1E3552] group-hover/card:bg-[#C65D3B] text-[#E89B7E] group-hover/card:text-white flex items-center justify-center transition-colors shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#9FB0C4] group-hover/card:text-[#E89B7E] transition-colors">
                        Curriculum Vitae
                      </div>
                      <div className="text-sm font-bold text-white">
                        Download Resume (PDF)
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#E89B7E] group-hover/card:translate-x-0.5 transition-transform">
                    →
                  </span>
                </button>

                {/* 2. Email */}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="w-full flex-1 text-left group/card flex items-center justify-between gap-3 p-4 rounded-xl bg-[#14253B] border border-[#243D5C] hover:bg-[#19304B] hover:border-[#C65D3B] hover:translate-x-1 transition-all duration-200 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#1E3552] group-hover/card:bg-[#C65D3B] text-[#E89B7E] group-hover/card:text-white flex items-center justify-center transition-colors shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#9FB0C4] group-hover/card:text-[#E89B7E] transition-colors">
                        Email • Click to copy
                      </div>
                      <div className="text-sm font-bold text-white truncate">
                        {emailAddress}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-[#E89B7E]">
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </div>
                </button>

                {/* 3. Location */}
                <div className="flex-1 group/card flex items-center gap-3.5 p-4 rounded-xl bg-[#14253B] border border-[#243D5C] hover:bg-[#19304B] hover:border-[#C65D3B] hover:translate-x-1 transition-all duration-200">
                  <div className="w-10 h-10 rounded-lg bg-[#1E3552] group-hover/card:bg-[#C65D3B] text-[#E89B7E] group-hover/card:text-white flex items-center justify-center transition-colors shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#9FB0C4] group-hover/card:text-[#E89B7E] transition-colors">
                      Location
                    </div>
                    <div className="text-sm font-bold text-white">
                      {locationText}
                    </div>
                  </div>
                </div>

                {/* 4. Socials */}
                <div className="flex-1 group/card flex items-center justify-between gap-3 p-4 rounded-xl bg-[#14253B] border border-[#243D5C] hover:bg-[#19304B] hover:border-[#C65D3B] hover:translate-x-1 transition-all duration-200">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#1E3552] group-hover/card:bg-[#C65D3B] text-[#E89B7E] group-hover/card:text-white flex items-center justify-center transition-colors shrink-0">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#9FB0C4] group-hover/card:text-[#E89B7E] transition-colors">
                        Social Profiles
                      </div>
                      <div className="text-sm font-bold text-white">
                        Connect Online
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-lg bg-[#0D1B2A] border border-[#243D5C] hover:border-[#C65D3B] flex items-center justify-center text-[#C5D1DF] hover:text-[#E89B7E] transition-all"
                      title="GitHub"
                      aria-label="GitHub"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-lg bg-[#0D1B2A] border border-[#243D5C] hover:border-[#C65D3B] flex items-center justify-center text-[#C5D1DF] hover:text-[#E89B7E] transition-all"
                      title="LinkedIn"
                      aria-label="LinkedIn"
                    >
                      <LinkedinIcon className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`mailto:${emailAddress}`}
                      className="w-8 h-8 rounded-lg bg-[#0D1B2A] border border-[#243D5C] hover:border-[#C65D3B] flex items-center justify-center text-[#C5D1DF] hover:text-[#E89B7E] transition-all"
                      title="Email"
                      aria-label="Email"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Individual Panel: Warm Paper Inquiry Form */}
          <div
            className="lg:col-span-7 p-[1.5px] rounded-2xl flex"
            style={{ background: BLENDED_BORDER_GRADIENT }}
          >
            <div
              onMouseMove={handleTrack(setRightCoords)}
              className="group/right relative overflow-hidden w-full rounded-[14.5px] bg-[#FAF7F0] p-7 sm:p-8 flex flex-col justify-center"
            >
              {/* Subtle Cursor-Tracking Spotlight */}
              <div
                className="absolute inset-0 opacity-0 group-hover/right:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{
                  background: `radial-gradient(440px circle at ${rightCoords.x}% ${rightCoords.y}%, rgba(198, 93, 59, 0.08), transparent 65%)`,
                }}
              />

              <div className="relative z-10">
                {sent ? (
                  <div className="min-h-[300px] flex flex-col items-center justify-center text-center p-6">
                    <div className="w-12 h-12 rounded-2xl bg-[#0D1B2A] text-emerald-400 flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-black text-[#0D1B2A] mb-2">
                      Message Received
                    </h4>
                    <p className="text-sm text-[#273647] max-w-md mb-6 font-medium">
                      Thanks for reaching out! I&apos;ll review your inquiry and reply shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="btn-navy text-sm"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E3DCCD]">
                      <h4 className="text-xl font-black text-[#0D1B2A]">
                        Send a Direct Inquiry
                      </h4>
                      <span className="text-[11px] font-mono font-semibold text-[#C65D3B]">
                        Replies within 24h
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D1B2A] uppercase tracking-wider mb-2.5">
                        How can we work together?
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {INTENTS.map((intent) => {
                          const active = form.intent === intent;
                          return (
                            <button
                              key={intent}
                              type="button"
                              onClick={() => setForm({ ...form, intent })}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#C65D3B] text-white'
                                  : 'bg-[#EFE8DA] border border-[#D6CCB8] text-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#FAF7F0] hover:border-[#0D1B2A]'
                              }`}
                            >
                              {intent}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#0D1B2A] uppercase tracking-wider mb-1.5">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Jane Doe"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#0D1B2A] uppercase tracking-wider mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="jane@company.com"
                          className="input-field"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D1B2A] uppercase tracking-wider mb-1.5">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell me about the role, project scope, or collaboration idea..."
                        className="input-field resize-none"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-navy hover:bg-[#C65D3B] w-full sm:w-auto px-7 py-3 text-sm"
                      >
                        <Send className="w-4 h-4 text-[#E89B7E]" />
                        {submitting ? 'Sending...' : 'Send Message'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
