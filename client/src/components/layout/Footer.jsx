import { Mail, MapPin } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../common/BrandIcons';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ profile }) {
  const email = profile?.email || 'ajayrajput3355@gmail.com';
  const location = profile?.location || 'PAN India / Remote';
  const github = profile?.socialLinks?.github || 'https://github.com/AjaYThaKuR-1999';
  const linkedin = profile?.socialLinks?.linkedin || 'https://linkedin.com/in/ajaythakur1999';

  const nameParts = (profile?.name || 'Ajay Kumar').trim().split(' ');
  const firstName = nameParts[0] || 'Ajay';
  const lastName = nameParts.slice(1).join(' ') || 'Kumar';

  return (
    <footer className="bg-[#0D1B2A] text-[#FAF7F0] pt-9 pb-5 border-t border-[#1E334D] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {/* Left Brand & Narrative Column */}
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4">
              <a href="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-br from-[#FAF7F0] via-[#C65D3B] to-[#0D1B2A] shrink-0 group-hover:scale-105 transition-transform">
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile?.name || 'Ajay Kumar'}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#14253B] flex items-center justify-center text-[#FAF7F0] font-black text-sm">
                      {firstName[0]}
                    </div>
                  )}
                </div>

                <span
                  className="text-xl font-black tracking-tight uppercase italic text-white pr-1.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {firstName}{' '}
                  <span className="inline-block pr-1 text-transparent bg-clip-text bg-gradient-to-r from-[#E89B7E] to-[#C65D3B]">
                    {lastName}
                  </span>
                </span>
              </a>

              {profile?.availableForWork !== false && (
                <div className="inline-flex items-center gap-2 px-3 py-0.5 bg-[#14253B] border border-[#243D5C] text-[#D2DCE8] rounded-full text-[10px] font-bold tracking-wider">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  AVAILABLE FOR NEW OPPORTUNITIES
                </div>
              )}
            </div>

            <div className="text-[#C5D1DF] text-sm leading-relaxed max-w-3xl space-y-2 font-normal">
              <p>
                Building the foundations that power reliable digital experiences—specializing in
                low-latency APIs, optimized databases, clean React interfaces, AI workflow
                automation, and cloud-ready infrastructures.
              </p>
              <p>
                Open to full-time, contract, or freelance collaborations across PAN India and
                Remote. Let&apos;s connect and build scalable, future-ready software together.
              </p>
            </div>
          </div>

          {/* Right Contact Column (Email → Location → Socials) */}
          <div className="lg:col-span-3 flex justify-start shrink-0 lg:pt-1">
            <div>
              <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-3.5 border-l-2 border-[#C65D3B] pl-3">
                Contact
              </h4>
              <ul className="space-y-2.5">
                <li className="flex items-center gap-2.5 text-[#E2E8F0] text-sm font-medium">
                  <div className="w-7 h-7 rounded-lg bg-[#14253B] border border-[#243D5C] flex items-center justify-center text-[#E89B7E] shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-[#E89B7E] transition-colors"
                  >
                    {email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5 text-[#E2E8F0] text-sm font-medium">
                  <div className="w-7 h-7 rounded-lg bg-[#14253B] border border-[#243D5C] flex items-center justify-center text-[#E89B7E] shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <span>{location}</span>
                </li>
              </ul>

              {/* Social Links */}
              <div className="flex items-center gap-2 mt-4">
                <a
                  href={github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-[#14253B] border border-[#243D5C] hover:border-[#C65D3B] hover:bg-[#19304B] flex items-center justify-center text-[#C5D1DF] hover:text-[#E89B7E] transition-all"
                  title="GitHub Profile"
                  aria-label="GitHub"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-[#14253B] border border-[#243D5C] hover:border-[#C65D3B] hover:bg-[#19304B] flex items-center justify-center text-[#C5D1DF] hover:text-[#E89B7E] transition-all"
                  title="LinkedIn Profile"
                  aria-label="LinkedIn"
                >
                  <LinkedinIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={`mailto:${email}`}
                  className="w-8 h-8 rounded-lg bg-[#14253B] border border-[#243D5C] hover:border-[#C65D3B] hover:bg-[#19304B] flex items-center justify-center text-[#C5D1DF] hover:text-[#E89B7E] transition-all"
                  title="Email Me"
                  aria-label="Email"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Separator & Copyright */}
        <div className="border-t border-[#1E334D] pt-4 text-center">
          <p className="text-[#9FB0C4] text-xs font-normal">
            &copy; {CURRENT_YEAR} Ajay Kumar. All rights reserved.{' '}
            <span className="mx-2 text-[#274160]">|</span> Built with React, Node.js, Express &amp;
            MongoDB (MERN Stack)
          </p>
        </div>
      </div>
    </footer>
  );
}
