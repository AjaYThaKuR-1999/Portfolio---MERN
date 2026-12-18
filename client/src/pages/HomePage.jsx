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

      const liveProfile =
        profRes.status === 'fulfilled' && profRes.value.data?.data
          ? profRes.value.data.data
          : null;

      setData((prev) => ({
        ...prev,
        profile: liveProfile
          ? {
              ...prev.profile,
              ...liveProfile,
              bio: liveProfile.bio || prev.profile.bio,
              stats:
                Array.isArray(liveProfile.stats) && liveProfile.stats.length > 0
                  ? liveProfile.stats
                  : prev.profile.stats,
              socialLinks: {
                ...prev.profile.socialLinks,
                ...(liveProfile.socialLinks || {}),
              },
            }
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

  // Record once per session when visitor scrolls/jumps to Projects or Let's Connect
  useEffect(() => {
    if (sessionStorage.getItem('home_explored')) return;
    const targets = ['projects', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit && !sessionStorage.getItem('home_explored')) {
          sessionStorage.setItem('home_explored', '1');
          trackEvent('home_full_scroll', { reachedSection: hit.target.id });
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [trackEvent]);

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
        <StatsBar profile={data.profile} />
        <ExperienceSection experiences={data.experiences} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} onProjectClick={handleProjectClick} />
        <ContactSection profile={data.profile} onResumeDownload={handleResumeDownload} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
