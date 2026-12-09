import { useState } from 'react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

function formatMonthYear(dateStr) {
  if (!dateStr) return 'Present';
  const [year, month] = dateStr.split('-');
  if (!year || !month) return dateStr;
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

const BLENDED_BORDER_GRADIENT =
  'linear-gradient(135deg, #0D1B2A 0%, #4E3434 50%, #C65D3B 100%)';

function ExperienceCard({ exp, isHovered, onHoverStart, onHoverEnd }) {
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const hasMultipleRoles = Array.isArray(exp.roles) && exp.roles.length > 0;
  const primaryRole = hasMultipleRoles ? exp.roles[0] : exp;
  const earlierRoles = hasMultipleRoles ? exp.roles.slice(1) : [];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      className="relative group"
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      {/* Timeline Node — ONLY the hovered company's circle highlights in orange */}
      <div
        className={`absolute -left-[36px] md:-left-[48px] top-8 w-5 h-5 rounded-full border-[3px] transition-all duration-300 ${
          isHovered
            ? 'bg-[#C65D3B] border-[#EFE8DA] ring-4 ring-[#C65D3B]/35 scale-110'
            : 'bg-[#0D1B2A] border-[#EFE8DA] ring-4 ring-[#0D1B2A]/10'
        }`}
      />

      {/* Always-Visible Blended Blue→Orange Border (1.5px) + Subtle Soft Orange Shadow on Hover */}
      <div
        className="p-[1.5px] rounded-2xl transition-all duration-300 group-hover:shadow-[0_4px_12px_-2px_rgba(198,93,59,0.28)] group-hover:-translate-y-0.5"
        style={{ background: BLENDED_BORDER_GRADIENT }}
      >
        <div
          onMouseMove={handleMouseMove}
          className="relative overflow-hidden rounded-[15px] bg-[#EFE8DA] group-hover:bg-[#FFFDF9] p-6 sm:p-7 transition-colors duration-300"
        >
          {/* Vibrant Pink + Orange Cursor Spotlight */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{
              background: `radial-gradient(500px circle at ${coords.x}% ${coords.y}%, rgba(244, 63, 94, 0.16), rgba(249, 115, 22, 0.10) 45%, transparent 70%)`,
            }}
          />

          <div className="relative z-10">
            {/* Main Role Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3.5">
              <div>
                <h4 className="text-xl sm:text-2xl font-black text-[#0D1B2A] group-hover:text-[#C65D3B] transition-colors">
                  {primaryRole.role}
                </h4>
                <p className="text-sm text-[#273647] font-bold mt-1">
                  {exp.company}
                  {exp.location ? ` • ${exp.location}` : ''}
                  {(primaryRole.employmentType || exp.employmentType) && (
                    <span className="text-[#C65D3B] font-semibold">
                      {' '}
                      • {primaryRole.employmentType || exp.employmentType}
                    </span>
                  )}
                </p>
              </div>

              <span className="inline-flex px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-[#0D1B2A] text-[#E89B7E] group-hover:bg-gradient-to-r group-hover:from-[#C65D3B] group-hover:to-[#E11D48] group-hover:text-white transition-all shrink-0 self-start">
                {formatMonthYear(primaryRole.startDate)} —{' '}
                {primaryRole.isCurrent ? 'Present' : formatMonthYear(primaryRole.endDate)}
              </span>
            </div>

            {/* Primary Role Bullets */}
            {primaryRole.highlights && primaryRole.highlights.length > 0 && (
              <ul className="space-y-1.5 text-sm sm:text-[15px] text-[#1E2D3D] leading-relaxed list-disc list-outside pl-5 font-medium">
                {primaryRole.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}

            {/* Nested Earlier Role(s) inside the same single-unit box */}
            {earlierRoles.length > 0 && (
              <div className="relative pl-6 ml-1 mt-6 space-y-6">
                <div
                  className="absolute left-0 top-2 bottom-0 w-[3px] rounded-full bg-[#0D1B2A]/30 group-hover:bg-gradient-to-b group-hover:from-[#C65D3B] group-hover:to-[#E11D48]/60 transition-colors"
                  aria-hidden="true"
                />

                {earlierRoles.map((sub) => (
                  <div key={sub._id} className="relative">
                    <span className="absolute -left-[30px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#0D1B2A] group-hover:bg-[#C65D3B] border-2 border-[#EFE8DA] group-hover:border-[#FFFDF9] transition-colors" />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <h5 className="text-lg sm:text-xl font-black text-[#0D1B2A] group-hover:text-[#C65D3B] transition-colors">
                          {sub.role}
                        </h5>
                        {sub.employmentType && (
                          <span className="text-sm font-semibold text-[#C65D3B]">
                            • {sub.employmentType}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-[#0D1B2A] text-[#E89B7E] group-hover:bg-gradient-to-r group-hover:from-[#C65D3B] group-hover:to-[#E11D48] group-hover:text-white transition-all shrink-0 self-start sm:self-center">
                        {formatMonthYear(sub.startDate)} — {formatMonthYear(sub.endDate)}
                      </span>
                    </div>

                    {sub.highlights && sub.highlights.length > 0 && (
                      <ul className="space-y-1.5 text-sm sm:text-[15px] text-[#1E2D3D] leading-relaxed list-disc list-outside pl-5 font-medium">
                        {sub.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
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

export default function ExperienceSection({ experiences = [] }) {
  const { ref, visible } = useScrollReveal(0.1);
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <section
      id="experience"
      ref={ref}
      className="py-16 bg-[#EFE8DA] border-b border-[#D6CCB8] scroll-mt-16"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <div className="max-w-4xl mb-12">
          <h2 className="font-bold text-[#C65D3B] uppercase tracking-[0.2em] text-sm sm:text-base mb-3">
            Professional Journey
          </h2>
          <h3 className="text-4xl sm:text-5xl font-black text-[#0D1B2A] leading-tight mb-4">
            Work Experience
          </h3>
          <p className="text-[#273647] text-base leading-relaxed font-medium">
            Over 3.5 years of engineering backend systems, database architectures, and full-stack web
            applications—ensuring seamless frontend integration, performance, and reliable cloud deployments.
          </p>
        </div>

        <div className="relative ml-3 md:ml-5 pl-7 md:pl-10 space-y-4">
          <div
            className="absolute left-0 top-2 bottom-0 w-1 rounded-full bg-gradient-to-b from-[#C65D3B] via-[#0D1B2A] to-[#0D1B2A]/60"
            aria-hidden="true"
          />

          {experiences.map((exp) => (
            <ExperienceCard
              key={exp._id}
              exp={exp}
              isHovered={hoveredId === exp._id}
              onHoverStart={() => setHoveredId(exp._id)}
              onHoverEnd={() => setHoveredId((prev) => (prev === exp._id ? null : prev))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
