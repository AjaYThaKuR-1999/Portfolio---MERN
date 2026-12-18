import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ExternalLink,
  FolderGit2,
  Star,
  Briefcase,
  Code2,
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Cpu,
  CheckCircle2,
  X,
} from 'lucide-react';
import { GithubIcon } from '../components/common/BrandIcons';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import api from '../services/api';
import { useAnalytics } from '../hooks/useAnalytics';
import { fallbackProfile } from '../services/mockData';

const BLENDED_BORDER_GRADIENT =
  'linear-gradient(135deg, #0D1B2A 0%, #4E3434 50%, #C65D3B 100%)';

function splitDescriptionSections(raw = '') {
  const text = String(raw || '').trim();
  if (!text) return { overview: '', contributions: '' };

  // Split if an explicit "Contributions" / "Key Responsibilities" heading exists
  const headingMatch = text.match(
    /\n+(?:my\s+contributions|key\s+contributions|contributions|responsibilities|highlights)\s*:?\s*\n+/i
  );
  if (headingMatch && headingMatch.index !== undefined) {
    return {
      overview: text.slice(0, headingMatch.index).trim(),
      contributions: text
        .slice(headingMatch.index + headingMatch[0].length)
        .trim(),
    };
  }

  // Otherwise split before the first bullet list if one follows intro paragraphs
  const bulletMatch = text.match(/\n+(?=[•\-*]\s+)/);
  if (bulletMatch && bulletMatch.index !== undefined) {
    return {
      overview: text.slice(0, bulletMatch.index).trim(),
      contributions: text.slice(bulletMatch.index).trim(),
    };
  }

  return { overview: text, contributions: '' };
}

export default function ProjectDetailPage() {
  const { id } = useParams();
  useAnalytics(true);

  const [project, setProject] = useState(null);
  const [profile, setProfile] = useState(fallbackProfile);
  const [loading, setLoading] = useState(true);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxImg, setLightboxImg] = useState('');
  const [logoError, setLogoError] = useState(false);
  const [cardCoords, setCardCoords] = useState({ x: 50, y: 50 });

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    setLoading(true);
    setActiveImgIdx(0);
    setLogoError(false);

    Promise.allSettled([api.get(`/projects/${id}`), api.get('/profile')]).then(
      ([projRes, profRes]) => {
        if (!active) return;
        if (projRes.status === 'fulfilled' && projRes.value.data?.data) {
          setProject(projRes.value.data.data);
        }
        if (profRes.status === 'fulfilled' && profRes.value.data?.data) {
          setProfile(profRes.value.data.data);
        }
        setLoading(false);
      }
    );

    return () => {
      active = false;
    };
  }, [id]);

  const { overview, contributions } = useMemo(
    () => splitDescriptionSections(project?.description),
    [project?.description]
  );

  const contributionItems = useMemo(() => {
    if (!contributions) return [];
    return contributions
      .split(/\r?\n/)
      .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);
  }, [contributions]);

  const githubUrl = project?.githubUrl || project?.gitHubRepoLink || '';
  const liveUrls =
    project?.liveUrls && project.liveUrls.length > 0
      ? project.liveUrls.filter((u) => u?.link)
      : project?.liveUrl
        ? [{ label: 'Live Demo', link: project.liveUrl }]
        : [];

  const galleryImages = (project?.images || []).filter(
    (img) => img && img !== 'no-photo.jpg'
  );

  const activeImage = galleryImages[activeImgIdx] || galleryImages[0] || '';

  return (
    <div className="min-h-screen bg-[#EFE8DA] text-[#0D1B2A] flex flex-col">
      <Navbar profile={profile} />

      {/* Fixed Top-Right Pill directly below Navbar Admin button & inline with Featured (Blue at rest) */}
      <Link
        to="/projects"
        className="group fixed right-4 sm:right-8 lg:right-10 top-28 z-40 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#C65D3B] border border-[#0D1B2A] hover:border-[#C65D3B] hover:-translate-y-0.5 text-xs font-bold text-[#FAF7F0] shadow-md hover:shadow-lg transition-all duration-200"
        title="View All Projects"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-[#E89B7E] group-hover:text-white group-hover:-translate-x-0.5 transition-all" />
        <span>All Projects</span>
      </Link>

      <main className="flex-1 pt-28 sm:pt-30 pb-20 relative overflow-hidden">
        {/* Subtle Architectural Dot Grid */}
        <div
          className="absolute inset-x-0 top-0 h-80 opacity-25 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #0D1B2A 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
          }}
        />

        {/* Aligned from "A" in AJAY KUMAR (left) to "Let's Connect" end (right) */}
        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-10">
          <div className="sm:pl-4 lg:pl-[108px] xl:pl-[132px] lg:pr-[190px] xl:pr-[205px]">
          {loading ? (
            <div className="space-y-6">
              <div className="h-28 rounded-2xl bg-[#FAF7F0]/70 border border-[#D6CCB8] animate-pulse" />
              <div className="h-64 rounded-2xl bg-[#FAF7F0]/70 border border-[#D6CCB8] animate-pulse" />
            </div>
          ) : !project ? (
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#D6CCB8] p-12 text-center max-w-xl mx-auto mt-10">
              <FolderGit2 className="w-10 h-10 text-[#C65D3B] mx-auto mb-3" />
              <h2 className="text-2xl font-black text-[#0D1B2A] mb-2">
                Project Not Found
              </h2>
              <p className="text-[#4B5B6E] text-sm mb-6">
                The project you&apos;re looking for may have been removed or is unavailable.
              </p>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D1B2A] hover:bg-[#C65D3B] text-[#FAF7F0] text-xs font-bold transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                All Projects
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Open Editorial Header */}
              <div className="pb-7 border-b border-[#D6CCB8]">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="border-l-[3px] border-[#C65D3B] pl-4 sm:pl-5 space-y-2.5">
                    <div className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#C65D3B]">
                      {project.category}
                    </div>

                    <div className="flex items-center gap-4">
                      {project.logo && !logoError && (
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#0D1B2A] p-2 flex items-center justify-center shrink-0">
                          <img
                            src={project.logo}
                            alt={`${project.title} logo`}
                            onError={() => setLogoError(true)}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <h1
                        className="text-3xl sm:text-5xl font-black text-[#0D1B2A] leading-tight tracking-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {project.title}
                      </h1>
                    </div>
                  </div>

                  {/* Right Side: Work & Featured stacked ABOVE URL links */}
                  <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 border border-[#0D1B2A]/20 hover:border-[#0D1B2A]/45 text-[11px] font-bold uppercase tracking-wider text-[#0D1B2A] shadow-xs hover:-translate-y-0.5 transition-all duration-150 cursor-default">
                        {project.projectType === 'professional' ? (
                          <>
                            <Briefcase className="w-3 h-3 text-[#C65D3B]" />
                            Work
                          </>
                        ) : (
                          <>
                            <Code2 className="w-3 h-3 text-[#C65D3B]" />
                            Personal
                          </>
                        )}
                      </span>

                      {project.featured && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/95 hover:bg-[#FAF0EB] border border-[#C65D3B]/45 hover:border-[#C65D3B] text-[11px] font-bold uppercase tracking-wider text-[#C65D3B] shadow-xs hover:-translate-y-0.5 transition-all duration-150 cursor-default">
                          <Star className="w-3 h-3 fill-[#C65D3B] text-[#C65D3B]" />
                          Featured
                        </span>
                      )}
                    </div>

                    {(liveUrls.length > 0 || githubUrl) && (
                      <div className="flex flex-wrap items-center gap-2.5">
                        {liveUrls.map((u, i) => (
                          <a
                            key={i}
                            href={u.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C65D3B] to-[#A14529] hover:from-[#0D1B2A] hover:to-[#1E334D] text-white text-xs sm:text-sm font-bold shadow-[3px_3px_0px_#0D1B2A]/20 hover:shadow-[3px_3px_0px_#C65D3B] hover:-translate-y-0.5 transition-all duration-200"
                          >
                            <ExternalLink className="w-4 h-4 text-[#FAF7F0] group-hover/btn:text-[#E89B7E] transition-colors" />
                            <span>{u.label || 'Live Demo'}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                          </a>
                        ))}

                        {githubUrl && (
                          <a
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#162940] text-[#FAF7F0] text-xs sm:text-sm font-bold shadow-[3px_3px_0px_#C65D3B]/40 hover:shadow-[3px_3px_0px_#C65D3B] hover:-translate-y-0.5 transition-all duration-200"
                          >
                            <GithubIcon className="w-4 h-4 text-[#E89B7E]" />
                            <span>Source Code</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 1. Overview -> 2. Tech Stack Used -> 3. My Contributions */}
              <div
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setCardCoords({
                    x: ((e.clientX - rect.left) / rect.width) * 100,
                    y: ((e.clientY - rect.top) / rect.height) * 100,
                  });
                }}
                className="group/card rounded-2xl p-[1.5px] shadow-[4px_4px_0px_#0D1B2A]/10 hover:shadow-[5px_5px_0px_#C65D3B]/25 transition-shadow duration-300"
                style={{ background: BLENDED_BORDER_GRADIENT }}
              >
                <div className="relative rounded-[14.5px] bg-[#FAF7F0] p-6 sm:p-8 space-y-6 overflow-hidden">
                  {/* Subtle Cursor-Tracking Warm Spotlight */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(600px circle at ${cardCoords.x}% ${cardCoords.y}%, rgba(198,93,59,0.08), transparent 45%)`,
                    }}
                  />

                  {/* 1. Overview */}
                  <div className="relative z-10">
                    <h2 className="inline-flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#C65D3B] mb-3.5">
                      <span className="w-6 h-6 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B]">
                        <FileText className="w-3.5 h-3.5" />
                      </span>
                      Overview
                    </h2>
                    {(() => {
                      const blocks = overview.split(/\r?\n\r?\n/);
                      const hasLeadLine = blocks.length > 1 && blocks[0].length < 90;
                      const lead = hasLeadLine ? blocks[0] : '';
                      const body = hasLeadLine ? blocks.slice(1).join('\n\n') : overview;
                      return (
                        <div className="space-y-3">
                          {lead && (
                            <p
                              className="text-lg sm:text-xl font-extrabold text-[#0D1B2A] tracking-tight"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {lead}
                            </p>
                          )}
                          <p className="text-[#1E2D3D] text-base sm:text-[17px] leading-relaxed whitespace-pre-line">
                            {body}
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  {/* 2. Tech Stack Used */}
                  {(project.technologies || []).length > 0 && (
                    <div className="relative z-10 pt-5 border-t border-[#E3DCCD]">
                      <h2 className="inline-flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#C65D3B] mb-3.5">
                        <span className="w-6 h-6 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B]">
                          <Cpu className="w-3.5 h-3.5" />
                        </span>
                        Tech Stack Used
                      </h2>
                      <div className="flex flex-wrap items-center gap-2">
                        {project.technologies.map((tech, idx) => (
                          <span
                            key={idx}
                            className="group/tag inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE8DA]/90 hover:bg-[#0D1B2A] border border-[#D6CCB8] hover:border-[#0D1B2A] text-xs font-bold text-[#0D1B2A] hover:text-[#FAF7F0] hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_#C65D3B] transition-all duration-150 cursor-default"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C65D3B] group-hover/tag:bg-[#E89B7E] transition-colors" />
                            <span>{tech}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. My Contributions (interactive bulleted rows) */}
                  {contributionItems.length > 0 && (
                    <div className="relative z-10 pt-5 border-t border-[#E3DCCD]">
                      <h2 className="inline-flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#C65D3B] mb-3.5">
                        <span className="w-6 h-6 rounded-lg bg-[#EFE8DA] border border-[#D6CCB8] flex items-center justify-center text-[#C65D3B]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                        My Contributions
                      </h2>
                      <ul className="space-y-2 text-[#1E2D3D] text-base sm:text-[17px] leading-relaxed">
                        {contributionItems.map((item, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 px-3 py-2 -mx-3 rounded-xl border border-transparent hover:bg-[#EFE8DA]/65 hover:border-[#D6CCB8] transition-colors duration-150"
                          >
                            <span className="mt-2.5 w-2 h-2 rounded-full bg-[#C65D3B] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Screenshot Showcase + Thumbnail Strip */}
              {galleryImages.length > 0 && (
                <div className="rounded-2xl bg-[#0D1B2A] border border-[#1E334D] p-4 sm:p-5 space-y-4">
                  <div className="relative rounded-xl overflow-hidden bg-[#091420] border border-[#1E334D]">
                    <img
                      src={activeImage}
                      alt={`${project.title} screenshot ${activeImgIdx + 1}`}
                      onClick={() => setLightboxImg(activeImage)}
                      className="w-full max-h-[520px] object-contain mx-auto cursor-zoom-in"
                    />

                    {galleryImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImgIdx(
                              (prev) =>
                                (prev - 1 + galleryImages.length) % galleryImages.length
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#FAF7F0]/90 hover:bg-white text-[#0D1B2A] shadow-md cursor-pointer transition-colors"
                          aria-label="Previous screenshot"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImgIdx((prev) => (prev + 1) % galleryImages.length)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-[#FAF7F0]/90 hover:bg-white text-[#0D1B2A] shadow-md cursor-pointer transition-colors"
                          aria-label="Next screenshot"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {galleryImages.length > 1 && (
                    <div className="flex flex-wrap items-center gap-3">
                      {galleryImages.map((src, idx) => {
                        const isActive = idx === activeImgIdx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveImgIdx(idx)}
                            className={`relative w-20 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                              isActive
                                ? 'border-[#C65D3B] ring-2 ring-[#C65D3B]/40 scale-[1.03]'
                                : 'border-[#274160] opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={src}
                              alt={`Thumbnail ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      </main>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg('')}
          className="fixed inset-0 z-50 bg-[#0D1B2A]/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImg('')}
            className="absolute top-5 right-5 p-2 rounded-xl bg-[#FAF7F0] text-[#0D1B2A] hover:text-[#C65D3B] cursor-pointer"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImg}
            alt="Project preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl max-h-[85vh] rounded-2xl border border-[#274160] object-contain shadow-2xl"
          />
        </div>
      )}

      <Footer profile={profile} />
    </div>
  );
}
