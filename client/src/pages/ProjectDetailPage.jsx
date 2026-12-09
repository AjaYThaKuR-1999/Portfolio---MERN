import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FolderGit2, Star } from 'lucide-react';
import { GithubIcon } from '../components/common/BrandIcons';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import api from '../services/api';
import { useAnalytics } from '../hooks/useAnalytics';
import { fallbackProfile } from '../services/mockData';

export default function ProjectDetailPage() {
  const { id } = useParams();
  useAnalytics(true);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get(`/projects/${id}`)
      .then((res) => {
        if (active && res.data?.data) {
          setProject(res.data.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const githubUrl = project?.githubUrl || project?.gitHubRepoLink || '';
  const liveUrls =
    project?.liveUrls && project.liveUrls.length > 0
      ? project.liveUrls
      : project?.liveUrl
      ? [{ label: 'Live Demo', link: project.liveUrl }]
      : [];

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#102033] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#4B5B6E] hover:text-[#C65D3B] transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </Link>

          {loading && !project ? (
            <div className="paper-card p-12 text-center text-[#556476]">Loading project...</div>
          ) : !project ? (
            <div className="paper-card p-12 text-center">
              <h2 className="text-2xl font-bold text-[#102033] mb-2">Project Not Found</h2>
              <p className="text-[#556476] text-sm mb-6">
                The project you&apos;re looking for may have been removed or is unavailable.
              </p>
              <Link to="/projects" className="btn-navy text-sm">
                Browse All Projects
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="paper-card p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2.5 mb-4">
                  <span className="px-3 py-1 rounded-full bg-[#102033] text-[#FAF8F3] text-xs font-semibold">
                    {project.category}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#EAE3D5] text-[#102033] text-xs font-bold uppercase">
                    {project.projectType}
                  </span>
                  {project.featured && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C65D3B] text-white text-xs font-semibold">
                      <Star className="w-3.5 h-3.5 fill-white text-white" />
                      Featured
                    </span>
                  )}
                </div>

                <h1 className="text-3xl sm:text-4xl font-black text-[#102033] mb-4">
                  {project.title}
                </h1>
                <p className="text-[#4B5B6E] text-base leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-[#E3DCCD]">
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-sand text-sm"
                    >
                      <GithubIcon className="w-4 h-4" />
                      Source Code
                    </a>
                  )}
                  {liveUrls.map((u, i) => (
                    <a
                      key={i}
                      href={u.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-terracotta text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {u.label || 'Live Demo'}
                    </a>
                  ))}
                </div>
              </div>

              {/* Tech Stack */}
              <div className="paper-card p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#102033] mb-4">Technologies Used</h2>
                <div className="flex flex-wrap gap-2.5">
                  {(project.technologies || []).map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-xl bg-[#102033] text-[#FAF8F3] text-sm font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Gallery */}
              {project.images &&
              project.images.filter((img) => img !== 'no-photo.jpg').length > 0 ? (
                <div className="paper-card p-6 sm:p-8">
                  <h2 className="text-lg font-bold text-[#102033] mb-4">Screenshots</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {project.images
                      .filter((img) => img !== 'no-photo.jpg')
                      .map((img, idx) => {
                        const src =
                          img.startsWith('http') || img.startsWith('/')
                            ? img
                            : `/uploads/${img}`;
                        return (
                          <img
                            key={idx}
                            src={src}
                            alt={`${project.title} screenshot ${idx + 1}`}
                            className="rounded-xl border border-[#E3DCCD] w-full h-60 object-cover"
                          />
                        );
                      })}
                  </div>
                </div>
              ) : (
                <div className="paper-card p-10 flex flex-col items-center justify-center text-[#556476]">
                  <FolderGit2 className="w-10 h-10 mb-2 text-[#C65D3B]" />
                  <span className="text-sm">No screenshots uploaded for this project yet.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer profile={fallbackProfile} />
    </div>
  );
}
