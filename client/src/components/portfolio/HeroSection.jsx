import { useState } from 'react';
import { Send, ArrowDown, Download } from 'lucide-react';

export default function HeroSection({ profile, onResumeDownload }) {
  const [cursor, setCursor] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursor({ x, y });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative flex flex-col justify-center items-center overflow-hidden bg-[#EFE8DA] text-[#0D1B2A] min-h-screen pt-24 pb-20"
    >
      {/* Cursor-Tracking Warm Spotlight */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(620px circle at ${cursor.x}% ${cursor.y}%, rgba(198, 93, 59, 0.16), transparent 60%)`,
        }}
      />

      {/* Architectural Dot Grid */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#0D1B2A 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center py-12">
        <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black tracking-normal leading-[1.15] text-[#0D1B2A] animate-fade-up">
          CRAFTING
          <span className="block mt-3 text-transparent bg-clip-text bg-gradient-to-r from-[#0D1B2A] via-[#C65D3B] to-[#0D1B2A]">
            FULL-STACK SCALE
          </span>
        </h1>

        <p
          className="mt-8 text-lg sm:text-2xl text-[#273647] max-w-4xl mx-auto leading-[1.7] font-medium animate-fade-up"
          style={{ animationDelay: '0.1s' }}
        >
          {profile?.headline ||
            'End-to-end React interfaces, resilient Node.js + MongoDB APIs, and automated AWS cloud deployments.'}
        </p>

        <div
          className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-5 animate-fade-up"
          style={{ animationDelay: '0.18s' }}
        >
          <a
            href="#contact"
            className="btn-navy text-base px-8 py-4 shadow-lg shadow-[#0D1B2A]/20"
          >
            Let&apos;s Connect
            <Send className="w-4 h-4 text-[#E89B7E]" />
          </a>

          <a
            href="#skills"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#FAF7F0] border-2 border-[#0D1B2A] hover:bg-[#0D1B2A] hover:text-[#FAF7F0] rounded-xl transition-all text-base font-bold text-[#0D1B2A]"
          >
            Explore Skills
            <ArrowDown className="w-4 h-4" />
          </a>

          {profile?.resumeUrl && (
            <button
              type="button"
              onClick={onResumeDownload}
              className="btn-terracotta text-base px-7 py-4"
            >
              <Download className="w-4 h-4" />
              Resume
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
