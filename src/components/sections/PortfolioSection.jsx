import { motion } from 'framer-motion';
import { AlertCircle, Film, Play, RefreshCw, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PROJECT_CATEGORIES } from '../../lib/constants';
import { isSupabaseConfigured } from '../../lib/supabase';
import { parseVideoUrl } from '../../utils/video';

export default function PortfolioSection({
  projects,
  loading,
  error,
  onRetry,
  onSelectProject,
}) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', ...PROJECT_CATEGORIES];

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((project) => project.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <section id="portfolio" className="relative bg-[#080808] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
              02 // Selected Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              PORTFOLIO GALLERY
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
            {categories.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-[#FF6B35] text-white shadow-[0_0_20px_rgba(255,107,53,0.35)]'
                      : 'border border-white/10 bg-[#141414] text-[#A1A1AA] hover:border-white/25 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl border border-white/10 bg-[#141414]"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-[#141414] p-10 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="mt-3 text-sm font-medium text-white">Unable to load projects</p>
            <p className="mt-1 text-xs text-[#A1A1AA]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-5 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        )}

        {/* Empty or Unconfigured State */}
        {!loading && !error && filteredProjects.length === 0 && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#141414] p-12 text-center">
            <Film className="h-10 w-10 text-[#FF6B35]" />
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              {!isSupabaseConfigured
                ? 'Connect Supabase to Display Live Projects'
                : activeCategory === 'All'
                  ? 'No Published Projects Yet'
                  : `No Projects in ${activeCategory}`}
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
              {!isSupabaseConfigured
                ? 'Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to stream published projects from PostgreSQL.'
                : 'Projects published from the Admin Dashboard will appear here automatically.'}
            </p>
          </div>
        )}

        {/* Project Grid */}
        {!loading && !error && filteredProjects.length > 0 && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => {
              const parsed = parseVideoUrl(project.video_url);
              const thumbSrc = project.thumbnail_url || parsed.thumbnailFallback;

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
                  className="cinema-card group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="relative aspect-video w-full overflow-hidden bg-[#0c0c0c] text-left focus:outline-none"
                    aria-label={`Play ${project.title}`}
                  >
                    {thumbSrc ? (
                      <img
                        src={thumbSrc}
                        alt={project.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1A1A1A] to-[#080808]">
                        <Film className="h-10 w-10 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-black/20 to-transparent" />

                    {/* Featured Badge */}
                    {project.featured && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FF6B35] px-2.5 py-1 text-[11px] font-semibold text-white shadow">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    )}

                    {/* Play Overlay */}
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-[#080808]/80 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#FF6B35] group-hover:bg-[#FF6B35]">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[#FF6B35]">
                      {project.category}
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white transition-colors group-hover:text-[#FF6B35]">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#A1A1AA]">
                      {project.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:text-[#FF6B35]"
                    >
                      <Play className="h-3.5 w-3.5 text-[#FF6B35]" /> Watch Preview
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
