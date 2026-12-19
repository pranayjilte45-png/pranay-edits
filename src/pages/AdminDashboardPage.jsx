import {
  ExternalLink,
  Film,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquareQuote,
  PhoneCall,
  Settings,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardOverview from '../components/admin/DashboardOverview';
import InquiriesManager from '../components/admin/InquiriesManager';
import ProfileSettingsManager from '../components/admin/ProfileSettingsManager';
import ProjectsManager from '../components/admin/ProjectsManager';
import PuneLeadsManager from '../components/admin/PuneLeadsManager';
import ServicesManager from '../components/admin/ServicesManager';
import TestimonialsManager from '../components/admin/TestimonialsManager';
import { useAuth } from '../context/AuthContext';
import {
  fetchInquiries,
  fetchProjects,
  fetchPuneLeads,
  fetchServices,
  fetchTestimonials,
} from '../services/portfolioApi';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: Film },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
  { id: 'pune-leads', label: 'Pune Calling List', icon: PhoneCall },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'profile', label: 'Profile Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [projects, setProjects] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [puneLeads, setPuneLeads] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  const loadAdminData = useCallback(async () => {
    setError('');
    try {
      const [proj, inq, srv, test, leadsRes] = await Promise.all([
        fetchProjects({ includeUnpublished: true }),
        fetchInquiries(),
        fetchServices(),
        fetchTestimonials(),
        fetchPuneLeads().catch(() => []),
      ]);
      setProjects(proj);
      setInquiries(inq);
      setServices(srv);
      setTestimonials(test);
      setPuneLeads(leadsRes);
    } catch (err) {
      setError(err?.message || 'Failed to load admin data from Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080808]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#FF6B35]/40 bg-[#141414] text-[#FF6B35]">
              <Film className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-extrabold tracking-wider text-white sm:text-base">
                PRANAY <span className="text-[#FF6B35]">EDITS</span>
              </p>
              <p className="text-[11px] text-[#A1A1AA]">Admin Studio &bull; {user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141414] px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141414] px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-[#FF6B35] text-white shadow-[0_0_20px_rgba(255,107,53,0.3)]'
                      : 'border border-white/5 bg-[#141414] text-[#A1A1AA] hover:border-white/15 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'inquiries' &&
                    inquiries.filter((i) => i.status === 'pending').length > 0 && (
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-black/25 text-white' : 'bg-[#FF6B35]/20 text-[#FF6B35]'
                        }`}
                      >
                        {inquiries.filter((i) => i.status === 'pending').length}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9">
          {error && (
            <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-white/10 bg-[#141414]">
              <Loader2 className="h-6 w-6 animate-spin text-[#FF6B35]" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <DashboardOverview
                  projects={projects}
                  inquiries={inquiries}
                  onNavigate={setActiveTab}
                />
              )}
              {activeTab === 'projects' && (
                <ProjectsManager projects={projects} onRefresh={loadAdminData} />
              )}
              {activeTab === 'inquiries' && (
                <InquiriesManager inquiries={inquiries} onRefresh={loadAdminData} />
              )}
              {activeTab === 'pune-leads' && (
                <PuneLeadsManager leads={puneLeads} onRefresh={loadAdminData} />
              )}
              {activeTab === 'services' && (
                <ServicesManager services={services} onRefresh={loadAdminData} />
              )}
              {activeTab === 'testimonials' && (
                <TestimonialsManager
                  testimonials={testimonials}
                  projects={projects}
                  onRefresh={loadAdminData}
                />
              )}
              {activeTab === 'profile' && <ProfileSettingsManager />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
