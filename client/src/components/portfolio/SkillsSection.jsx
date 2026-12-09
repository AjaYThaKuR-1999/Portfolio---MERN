import { useState, useRef } from 'react';
import {
  Layout,
  Server,
  Database,
  Cloud,
  ShieldCheck,
  Terminal,
  Code2,
  Cpu,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const ICON_MAP = {
  Layout,
  Server,
  Database,
  Cloud,
  ShieldCheck,
  Terminal,
  Code2,
  Cpu,
  Sparkles,
  Zap,
};

const SHORT_LABELS = {
  'Backend & Frameworks': 'Backend',
  'Frontend Engineering': 'Frontend',
  'Database & ORM': 'Databases',
  'DevOps & Cloud': 'DevOps',
  'AI & Automation': 'AI & Automation',
  'Architecture & Systems': 'Architecture',
  'Security & Access Control': 'Security',
  'Real-time & Messaging': 'Real-time',
  'Testing & API Docs': 'Testing',
};

function SkillCard({ skill, isHighlighted, cardRef }) {
  const Icon = ICON_MAP[skill.icon] || Code2;
  const items = skill.items || [];

  return (
    <div
      ref={cardRef}
      className={`group rounded-2xl overflow-hidden bg-[#FAF7F0] transition-all duration-300 flex flex-col border-2 ${
        isHighlighted
          ? 'border-[#C65D3B] shadow-[7px_7px_0px_#C65D3B] -translate-y-1.5'
          : 'border-[#0D1B2A] shadow-[5px_5px_0px_#0D1B2A] hover:border-[#C65D3B] hover:shadow-[7px_7px_0px_#C65D3B] hover:-translate-y-1.5'
      }`}
    >
      {/* Midnight Navy Header Strip (consistent height across all cards) */}
      <div className="px-5 py-4 bg-[#0D1B2A] text-[#FAF7F0] flex items-center gap-3 min-h-[72px]">
        <div className="w-10 h-10 rounded-xl bg-[#162940] border border-[#274160] group-hover:bg-[#C65D3B] group-hover:border-[#C65D3B] text-[#E89B7E] group-hover:text-white flex items-center justify-center transition-all duration-300 shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <h4 className="text-base sm:text-lg font-extrabold text-white group-hover:text-[#E89B7E] transition-colors leading-tight">
          {skill.category}
        </h4>
      </div>

      {/* Warm Paper Body (minimum 2 lines gap between description and skill tags) */}
      <div className="p-6 flex-1 flex flex-col">
        {skill.description && (
          <p className="text-[#273647] text-sm leading-relaxed mb-10 font-medium min-h-[44px]">
            {skill.description}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t border-[#E3DCCD]">
          {items.map((item, i) => (
            <span
              key={i}
              className="px-2.5 py-1 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#FAF7F0] hover:border-[#0D1B2A] text-xs font-semibold transition-colors duration-200 cursor-default"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SkillsSection({ skills = [] }) {
  const { ref, visible } = useScrollReveal(0.08);
  const [activeId, setActiveId] = useState(null);
  const cardRefs = useRef({});

  const handleJumpToSkill = (id) => {
    setActiveId(id);
    const targetEl = cardRefs.current[id];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => {
      setActiveId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const firstRow = skills.slice(0, 5);
  const secondRow = skills.slice(5);

  return (
    <section
      id="skills"
      ref={ref}
      className="py-16 bg-[#EFE8DA] scroll-mt-16 border-b border-[#D6CCB8]"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {/* Header Row: Title on Left, 2-Line Pills in Front of It */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-6 border-b border-[#D6CCB8]">
          <div>
            <h2 className="font-bold text-[#C65D3B] uppercase tracking-[0.2em] text-sm sm:text-base mb-2">
              Technical Capabilities
            </h2>
            <h3 className="text-4xl sm:text-5xl font-black text-[#0D1B2A] leading-tight">
              Engineering Stack
            </h3>
          </div>

          <div className="flex flex-col lg:items-end gap-2">
            <div className="flex flex-wrap lg:justify-end gap-2">
              {firstRow.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => handleJumpToSkill(s._id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeId === s._id
                      ? 'bg-[#C65D3B] text-white shadow-sm'
                      : 'bg-[#FAF7F0] border border-[#D6CCB8] text-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#FAF7F0] hover:border-[#0D1B2A]'
                  }`}
                >
                  {SHORT_LABELS[s.category] || s.category}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap lg:justify-end gap-2">
              {secondRow.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => handleJumpToSkill(s._id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeId === s._id
                      ? 'bg-[#C65D3B] text-white shadow-sm'
                      : 'bg-[#FAF7F0] border border-[#D6CCB8] text-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#FAF7F0] hover:border-[#0D1B2A]'
                  }`}
                >
                  {SHORT_LABELS[s.category] || s.category}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => (
            <SkillCard
              key={skill._id}
              skill={skill}
              isHighlighted={activeId === skill._id}
              cardRef={(el) => {
                cardRefs.current[skill._id] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
