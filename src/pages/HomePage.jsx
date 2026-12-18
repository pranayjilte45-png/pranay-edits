import { useCallback, useEffect, useState } from 'react';
import Footer from '../components/common/Footer';
import Navbar from '../components/common/Navbar';
import Preloader from '../components/common/Preloader';
import VideoModal from '../components/common/VideoModal';
import AboutSection from '../components/sections/AboutSection';
import ContactSection from '../components/sections/ContactSection';
import HeroSection from '../components/sections/HeroSection';
import PortfolioSection from '../components/sections/PortfolioSection';
import ShowreelSection from '../components/sections/ShowreelSection';
import ServicesSection from '../components/sections/ServicesSection';
import SkillsSection from '../components/sections/SkillsSection';
import TestimonialsSection from '../components/sections/TestimonialsSection';
import {
  fetchProjects,
  fetchPublicProfile,
  fetchServices,
  fetchTestimonials,
} from '../services/portfolioApi';

export default function HomePage() {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  const [selectedProject, setSelectedProject] = useState(null);
  const [preselectedCategory, setPreselectedCategory] = useState('');

  const loadData = useCallback(async () => {
    setLoadingProjects(true);
    setLoadingServices(true);
    setProjectsError('');

    const [profileRes, projectsRes, servicesRes, testimonialsRes] = await Promise.allSettled([
      fetchPublicProfile(),
      fetchProjects({ includeUnpublished: false }),
      fetchServices(),
      fetchTestimonials(),
    ]);

    if (profileRes.status === 'fulfilled') {
      setProfile(profileRes.value);
    }

    if (projectsRes.status === 'fulfilled') {
      setProjects(projectsRes.value);
    } else {
      setProjectsError(projectsRes.reason?.message || 'Could not fetch portfolio projects.');
    }
    setLoadingProjects(false);

    if (servicesRes.status === 'fulfilled') {
      setServices(servicesRes.value);
    }
    setLoadingServices(false);

    if (testimonialsRes.status === 'fulfilled') {
      setTestimonials(testimonialsRes.value);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBookService = (serviceTitle) => {
    setPreselectedCategory(serviceTitle);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <Preloader />
      <Navbar />

      <main>
        <HeroSection profile={profile} />
        <ShowreelSection profile={profile} />
        <PortfolioSection
          projects={projects}
          loading={loadingProjects}
          error={projectsError}
          onRetry={loadData}
          onSelectProject={setSelectedProject}
        />
        <AboutSection profile={profile} />
        <ServicesSection
          services={services}
          loading={loadingServices}
          onBookService={handleBookService}
        />
        <TestimonialsSection testimonials={testimonials} />
        <SkillsSection />
        <ContactSection profile={profile} preselectedCategory={preselectedCategory} />
      </main>

      <Footer profile={profile} />

      <VideoModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
