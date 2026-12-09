import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Shield, LayoutDashboard, LogOut, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Navbar({ profile, onResumeDownload }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const { isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);

      if (location.pathname !== '/') return;

      const scrollPos = window.scrollY + 140;
      const sections = ['contact', 'projects', 'skills', 'experience'];
      let current = 'home';

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
          break;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const handleSectionClick = (e, sectionId) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
      } else {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(sectionId === 'home' ? '/' : `/#${sectionId}`);
    }
  };

  const handleResumeClick = () => {
    setMobileOpen(false);
    if (onResumeDownload) {
      onResumeDownload();
    } else if (profile?.resumeUrl) {
      window.open(profile.resumeUrl, '_blank', 'noopener,noreferrer');
    } else {
      toast.info('Resume will be available once uploaded from the Admin Console.');
    }
  };

  const navLinks = [
    { id: 'home', label: 'Home', to: '/' },
    { id: 'experience', label: 'Experience', section: 'experience' },
    { id: 'skills', label: 'Skills', section: 'skills' },
    { id: 'projects', label: 'Projects', section: 'projects' },
    { id: 'contact', label: "Let's Connect", section: 'contact' },
  ];

  const isLinkActive = (item) => {
    if (item.section) {
      return activeSection === item.id && location.pathname === '/';
    }
    return location.pathname === '/' && activeSection === item.id;
  };

  const nameParts = (profile?.name || 'Ajay Kumar').trim().split(' ');
  const firstName = nameParts[0] || 'Ajay';
  const lastName = nameParts.slice(1).join(' ') || 'Kumar';

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[#FAF7F0]/95 backdrop-blur-md border-[#D6CCB8] shadow-sm'
          : 'bg-[#EFE8DA]/85 backdrop-blur-sm border-[#D6CCB8]/70'
      }`}
    >
      <div className="w-full px-4 sm:px-8 lg:px-10">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Left: Avatar + Name & Designation */}
          <Link
            to="/"
            onClick={(e) => handleSectionClick(e, 'home')}
            className="flex items-center gap-3 group shrink-0 sm:pl-4 lg:pl-14 xl:pl-20"
          >
            <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-br from-[#0D1B2A] via-[#C65D3B] to-[#0D1B2A] shrink-0 group-hover:scale-105 transition-transform">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile?.name || 'Ajay Kumar'}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-[#0D1B2A] flex items-center justify-center text-[#FAF7F0] font-black text-sm">
                  {firstName[0]}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <span
                className="text-lg font-black tracking-tight uppercase italic leading-none text-[#0D1B2A] pr-1.5"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {firstName}{' '}
                <span className="inline-block pr-1 text-transparent bg-clip-text bg-gradient-to-r from-[#C65D3B] to-[#0D1B2A]">
                  {lastName}
                </span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#4B5B6E] font-bold mt-1">
                {profile?.title || 'Full-Stack Developer'}
              </span>
            </div>
          </Link>

          {/* Right: Nav Links + Resume + Admin */}
          <div className="hidden lg:flex items-center gap-6">
            <nav className="flex items-center gap-6">
              {navLinks.map((item) => {
                const active = isLinkActive(item);
                const classes = `text-sm font-bold transition-all duration-200 bg-clip-text text-transparent ${
                  active
                    ? 'bg-gradient-to-r from-[#C65D3B] via-[#0D1B2A] to-[#C65D3B] drop-shadow-[0_0_8px_rgba(198,93,59,0.35)] scale-[1.03]'
                    : 'bg-gradient-to-r from-[#091420] to-[#1E334D] hover:from-[#C65D3B] hover:via-[#0D1B2A] hover:to-[#C65D3B]'
                }`;

                if (item.section) {
                  return (
                    <a
                      key={item.id}
                      href={`/#${item.section}`}
                      onClick={(e) => handleSectionClick(e, item.section)}
                      className={classes}
                    >
                      {item.label}
                    </a>
                  );
                }

                if (item.id === 'home') {
                  return (
                    <a
                      key={item.id}
                      href="/"
                      onClick={(e) => handleSectionClick(e, 'home')}
                      className={classes}
                    >
                      {item.label}
                    </a>
                  );
                }

                return (
                  <Link key={item.id} to={item.to} className={classes}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Resume + Admin Buttons (no vertical divider, balanced proportion) */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleResumeClick}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D1B2A] hover:bg-[#162940] hover:-translate-y-0.5 text-xs font-bold shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                title="Download Resume"
              >
                <Download className="w-3.5 h-3.5 text-[#E89B7E]" />
                <span className="bg-gradient-to-r from-[#FAF7F0] to-[#E89B7E] bg-clip-text text-transparent">
                  Resume
                </span>
              </button>

              {isAuthenticated ? (
                <>
                  <Link
                    to="/admin"
                    className="group/admin inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F0] hover:bg-[#0D1B2A] border border-[#C8BCA4] hover:border-[#0D1B2A] hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#C65D3B]/20 text-xs font-bold transition-all duration-200"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#C65D3B] group-hover/admin:text-[#E89B7E] transition-colors" />
                    <span className="bg-gradient-to-r from-[#0D1B2A] to-[#C65D3B] group-hover/admin:from-[#FAF7F0] group-hover/admin:to-[#E89B7E] bg-clip-text text-transparent">
                      Dashboard
                    </span>
                  </Link>
                  <button
                    onClick={logout}
                    className="p-2 rounded-xl border border-[#C8BCA4] text-[#4B5B6E] hover:text-[#C65D3B] hover:border-[#C65D3B] transition-colors cursor-pointer"
                    title="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <Link
                  to="/admin/login"
                  className="group/admin inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F0] hover:bg-[#0D1B2A] border border-[#C8BCA4] hover:border-[#0D1B2A] hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#C65D3B]/20 text-xs font-bold transition-all duration-200"
                  title="Admin Console"
                >
                  <Shield className="w-3.5 h-3.5 text-[#C65D3B] group-hover/admin:text-[#E89B7E] group-hover/admin:scale-110 transition-all" />
                  <span className="bg-gradient-to-r from-[#0D1B2A] to-[#C65D3B] group-hover/admin:from-[#FAF7F0] group-hover/admin:to-[#E89B7E] bg-clip-text text-transparent">
                    Admin
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg bg-[#0D1B2A] text-[#FAF7F0] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAF7F0] border-t border-[#D6CCB8] px-4 py-3 space-y-1 shadow-lg">
          {navLinks.map((item) =>
            item.section ? (
              <a
                key={item.id}
                href={`/#${item.section}`}
                onClick={(e) => handleSectionClick(e, item.section)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  isLinkActive(item) ? 'text-[#C65D3B]' : 'text-[#0D1B2A]'
                }`}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.id}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  isLinkActive(item) ? 'text-[#C65D3B]' : 'text-[#0D1B2A]'
                }`}
              >
                {item.label}
              </Link>
            )
          )}
          <button
            type="button"
            onClick={handleResumeClick}
            className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0D1B2A] hover:bg-[#EFE8DA] cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C65D3B]" />
            Download Resume
          </button>
          <div className="pt-2 border-t border-[#D6CCB8]">
            {isAuthenticated ? (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold text-[#0D1B2A]"
              >
                <LayoutDashboard className="w-4 h-4 text-[#C65D3B]" />
                Admin Dashboard
              </Link>
            ) : (
              <Link
                to="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold text-[#0D1B2A]"
              >
                <Shield className="w-4 h-4 text-[#C65D3B]" />
                Admin Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
