import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import ProjectCard from './ProjectCard';
import { useScrollReveal } from '../../hooks/useScrollReveal';

export default function ProjectsSection({ projects = [], onProjectClick }) {
  const { ref, visible } = useScrollReveal(0.1);
  const featured = projects.slice(0, 5);

  return (
    <section
      id="projects"
      ref={ref}
      className="py-16 bg-[#EFE8DA] border-b border-[#D6CCB8] scroll-mt-16"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-bold text-[#C65D3B] uppercase tracking-[0.2em] text-sm sm:text-base mb-2">
              Engineering Showcase
            </h2>
            <h3 className="text-4xl sm:text-5xl font-black text-[#0D1B2A] leading-tight">
              Featured Projects
            </h3>
          </div>

          <Link
            to="/projects"
            className="group inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-[#FAF7F0] hover:bg-[#0D1B2A] border border-[#C8BCA4] hover:border-[#0D1B2A] text-xs font-bold text-[#0D1B2A] hover:text-[#FAF7F0] shadow-[3px_3px_0px_#0D1B2A]/15 hover:shadow-[3px_3px_0px_#C65D3B] hover:-translate-y-0.5 transition-all duration-200"
          >
            <span>View All Projects</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C65D3B] group-hover:text-[#E89B7E] group-hover:translate-x-0.5 transition-all" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onProjectClick={onProjectClick}
            />
          ))}

          {/* 6th Slot: View All Card */}
          <Link
            to="/projects"
            className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0D1B2A]/45 bg-[#FAF7F0] hover:bg-[#0D1B2A] hover:border-[#C65D3B] shadow-[4px_4px_0px_#0D1B2A]/25 hover:shadow-[6px_6px_0px_#C65D3B] hover:-translate-y-1 transition-all duration-300 h-[400px]"
          >
            <div className="flex flex-col items-center gap-4 text-center px-6">
              <div className="w-14 h-14 rounded-2xl bg-[#0D1B2A] group-hover:bg-[#C65D3B] flex items-center justify-center text-[#E89B7E] group-hover:text-white transition-all duration-300">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[#0D1B2A] group-hover:text-white font-extrabold text-lg mb-1 transition-colors">
                  View All Projects
                </div>
                <div className="text-[#4B5B6E] group-hover:text-[#C5D1DF] text-xs leading-relaxed transition-colors">
                  Explore the complete portfolio of full-stack &amp; backend engineering work
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D1B2A] group-hover:bg-[#C65D3B] text-white rounded-xl text-xs font-bold transition-all">
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                Browse All
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
