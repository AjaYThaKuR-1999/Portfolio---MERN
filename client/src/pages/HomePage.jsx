import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/portfolio/HeroSection';
import StatsBar from '../components/portfolio/StatsBar';
import SkillsSection from '../components/portfolio/SkillsSection';
import ExperienceSection from '../components/portfolio/ExperienceSection';
import ProjectsSection from '../components/portfolio/ProjectsSection';
import ContactSection from '../components/portfolio/ContactSection';
import api from '../services/api';
import { useAnalytics } from '../hooks/useAnalytics';
import {
  fallbackProfile,
  fallbackSkills,
  fallbackExperience,
} from '../services/mockData';

export default function HomePage() {
  const { trackEvent } = useAnalytics(true);
  const location = useLocation();
  const [data, setData] = useState({
    profile: fallbackProfile,
    skills: fallbackSkills,
    experiences: fallbackExperience,
    projects: [],
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get('/profile'),
      api.get('/projects?featured=true'),
    ]).then(([profRes, projRes]) => {
      if (!active) return;
      const featuredProjects =
        projRes.status === 'fulfilled' && Array.isArray(projRes.value.data?.data)
          ? projRes.value.data.data
          : [];

      setData((prev) => ({
        ...prev,
        profile:
          profRes.status === 'fulfilled' && profRes.value.data?.data
            ? profRes.value.data.data
            : prev.profile,
        projects: featuredProjects,
      }));

      // If no projects are marked featured yet, load all active projects for showcase
      if (featuredProjects.length === 0) {
        api
          .get('/projects')
          .then((allRes) => {
            if (active && Array.isArray(allRes.data?.data)) {
              setData((prev) => ({ ...prev, projects: allRes.data.data }));
            }
          })
          .catch(() => {});
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
    return () => clearTimeout(timer);
  }, [location.hash]);

  const handleResumeDownload = () => {
    trackEvent('resume_download', { source: 'portfolio' });
    if (data.profile?.resumeUrl) {
      window.open(data.profile.resumeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleProjectClick = (project) => {
    trackEvent('project_click', { projectId: project._id, title: project.title });
  };

  return (
    <div className="min-h-screen bg-[#EFE8DA] text-[#0D1B2A] flex flex-col">
      <Navbar profile={data.profile} onResumeDownload={handleResumeDownload} />
      <main className="flex-1">
        <HeroSection profile={data.profile} onResumeDownload={handleResumeDownload} />
        <StatsBar stats={data.profile?.stats} profile={data.profile} />
        <ExperienceSection experiences={data.experiences} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} onProjectClick={handleProjectClick} />
        <ContactSection profile={data.profile} onResumeDownload={handleResumeDownload} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
