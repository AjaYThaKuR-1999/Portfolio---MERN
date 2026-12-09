import { Link } from 'react-router-dom';
import { FolderGit2, Star, Briefcase, Code2 } from 'lucide-react';

export default function ProjectCard({ project, onProjectClick }) {
  const imageUrl =
    project.image ||
    (project.images && project.images[0] && project.images[0] !== 'no-photo.jpg'
      ? project.images[0].startsWith('http') || project.images[0].startsWith('/')
        ? project.images[0]
        : `/uploads/${project.images[0]}`
      : '');

  const logoUrl =
    project.logoUrl ||
    (project.logo
      ? project.logo.startsWith('http') || project.logo.startsWith('/')
        ? project.logo
        : `/uploads/${project.logo}`
      : '');

  return (
    <Link
      to={`/projects/${project._id}`}
      onClick={() => onProjectClick?.(project)}
      className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-[#0D1B2A] hover:border-[#C65D3B] bg-[#0D1B2A] h-[400px] shadow-[4px_4px_0px_#0D1B2A] hover:shadow-[6px_6px_0px_#C65D3B] hover:-translate-y-1 transition-all duration-300"
    >
      {/* Visual Area (logo > gallery > dot-grid placeholder) */}
      <div className="relative overflow-hidden shrink-0 h-[calc(100%-96px)]">
        {logoUrl ? (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0D1B2A] via-[#152B44] to-[#091420] flex items-center justify-center">
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(232,155,126,0.8) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            />
            <img
              src={logoUrl}
              alt={project.title}
              className="relative z-10 max-h-40 w-auto object-contain p-6 group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        ) : imageUrl ? (
          <>
            <img
              src={imageUrl}
              alt={project.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B2A]/85 via-transparent to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0D1B2A] via-[#152B44] to-[#091420] flex flex-col items-center justify-center gap-3">
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(232,155,126,0.7) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            />
            <div className="relative z-10 w-14 h-14 rounded-2xl bg-[#162940] border border-[#274160] flex items-center justify-center text-[#E89B7E]">
              <FolderGit2 className="w-7 h-7" />
            </div>
          </div>
        )}
      </div>

      {/* Signature Curtain Drawer (slides up on hover) */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-[#FAF7F0] text-[#0D1B2A] border-t border-[#D6CCB8] translate-y-[calc(100%-96px)] group-hover:translate-y-0 transition-transform duration-400 ease-out">
        {/* Always-visible header */}
        <div className="px-5 pt-4 pb-3 min-h-[96px]">
          <h4 className="text-[15px] font-extrabold text-[#0D1B2A] group-hover:text-[#C65D3B] leading-snug mb-2.5 line-clamp-2 transition-colors">
            {project.title}
          </h4>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-md bg-[#0D1B2A] text-[#FAF7F0] text-[9px] font-bold uppercase tracking-wider">
              {project.category}
            </span>
            {project.projectType === 'professional' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[#0D1B2A] text-[9px] font-bold uppercase tracking-wider">
                <Briefcase className="w-2.5 h-2.5 text-[#C65D3B]" />
                Work
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFE8DA] border border-[#D6CCB8] text-[#0D1B2A] text-[9px] font-bold uppercase tracking-wider">
                <Code2 className="w-2.5 h-2.5 text-[#C65D3B]" />
                Personal
              </span>
            )}
            {project.featured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C65D3B] text-white text-[9px] font-bold uppercase tracking-wider">
                <Star className="w-2.5 h-2.5 fill-white" />
                Featured
              </span>
            )}
          </div>
        </div>

        {/* Revealed on hover: Description + Tech Chips */}
        <div className="px-5 pb-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
          <p className="text-[#273647] text-xs sm:text-sm leading-relaxed line-clamp-3 mb-3">
            {project.description}
          </p>
          <div className="border-t border-[#E3DCCD] pt-3 flex flex-wrap gap-1.5">
            {(project.technologies || []).slice(0, 6).map((tech, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-[#EFE8DA] border border-[#D6CCB8] text-[10px] font-bold text-[#0D1B2A] uppercase tracking-wide"
              >
                {tech}
              </span>
            ))}
            {(project.technologies || []).length > 6 && (
              <span className="px-2 py-0.5 rounded bg-[#0D1B2A] text-[10px] font-bold text-[#E89B7E]">
                +{project.technologies.length - 6}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
