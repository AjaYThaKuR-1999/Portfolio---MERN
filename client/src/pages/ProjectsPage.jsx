import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Layers, X } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProjectCard from '../components/portfolio/ProjectCard';
import api from '../services/api';
import { useAnalytics } from '../hooks/useAnalytics';
import { fallbackProfile } from '../services/mockData';

export default function ProjectsPage() {
  const { trackEvent } = useAnalytics(true);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(fallbackProfile);

  const [search, setSearch] = useState('');
  const [projectType, setProjectType] = useState('All');

  const searchRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;

    Promise.allSettled([api.get('/projects'), api.get('/profile')]).then(
      ([projRes, profRes]) => {
        if (!active) return;
        if (
          projRes.status === 'fulfilled' &&
          Array.isArray(projRes.value.data?.data)
        ) {
          setProjects(projRes.value.data.data);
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
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      const inInput =
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA';
      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchRef.current) {
        if (search) setSearch('');
        else searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [search]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesType = projectType === 'All' || p.projectType === projectType;
      const matchesSearch =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q));
      return matchesType && matchesSearch;
    });
  }, [projects, projectType, search]);

  const resetFilters = () => {
    setSearch('');
    setProjectType('All');
  };

  return (
    <div className="min-h-screen bg-[#EFE8DA] text-[#0D1B2A] flex flex-col">
      <Navbar profile={profile} />

      <main className="flex-1 pt-26 sm:pt-28 pb-20 relative overflow-hidden">
        {/* Subtle Architectural Dot Grid */}
        <div
          className="absolute inset-x-0 top-0 h-56 opacity-25 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #0D1B2A 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Sleek Single-Row Header: Wide Editorial Title Lockup Left, Search + Type Switcher Right */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 mb-8 border-b border-[#D6CCB8]">
            <div className="border-l-[3px] border-[#C65D3B] pl-4 sm:pl-5 py-0.5">
              <div className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-mono font-bold uppercase tracking-[0.26em] text-[#C65D3B] mb-2.5">
                <span className="w-7 h-[2px] bg-[#C65D3B] rounded-full" />
                <span>Engineering Archive • Full-Stack &amp; Backend</span>
              </div>
              <h1
                className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-normal text-[#0D1B2A] leading-none"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Projects{' '}
                <span className="italic pr-2 text-transparent bg-clip-text bg-gradient-to-r from-[#C65D3B] via-[#A14529] to-[#0D1B2A]">
                  Built &amp; Shipped
                </span>
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:w-80 lg:w-96">
                <Search className="w-4 h-4 text-[#4B5B6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title or tag..."
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#C8BCA4] focus:border-[#C65D3B] focus:outline-none text-sm font-medium text-[#0D1B2A] placeholder:text-[#6B7A8C] transition-colors"
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4B5B6E] hover:text-[#C65D3B] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex px-1.5 py-0.5 rounded bg-[#EFE8DA] border border-[#D6CCB8] text-[10px] font-mono text-[#4B5B6E] absolute right-3 top-1/2 -translate-y-1/2">
                    /
                  </kbd>
                )}
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF7F0] border border-[#C8BCA4]">
                {[
                  { id: 'All', label: 'All' },
                  { id: 'professional', label: 'Work' },
                  { id: 'personal', label: 'Personal' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProjectType(t.id)}
                    className={`px-4 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                      projectType === t.id
                        ? 'bg-[#0D1B2A] text-[#FAF7F0]'
                        : 'text-[#4B5B6E] hover:text-[#0D1B2A]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Project Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[400px] rounded-2xl bg-[#FAF7F0] border border-[#D6CCB8] animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#D6CCB8] p-12 text-center">
              <Layers className="w-10 h-10 text-[#C65D3B] mx-auto mb-3" />
              <h3 className="text-lg font-extrabold text-[#0D1B2A]">
                No matching projects
              </h3>
              <p className="text-sm text-[#4B5B6E] mt-1 mb-5">
                Try searching with a different title or technology tag.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#C65D3B] text-[#FAF7F0] text-xs font-bold transition-colors cursor-pointer"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onProjectClick={(p) =>
                    trackEvent('project_click', { projectId: p._id, title: p.title })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer profile={profile} />
    </div>
  );
}
