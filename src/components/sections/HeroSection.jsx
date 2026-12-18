import { motion } from 'framer-motion';
import { ArrowDownRight, Play } from 'lucide-react';
import { parseVideoUrl } from '../../utils/video';
import HeroCinemaVisual from './HeroCinemaVisual';

export default function HeroSection({ profile }) {
  const bgParsed = parseVideoUrl(profile?.hero_bg_video_url || '');

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-[#080808] pt-24 pb-16"
    >
      {/* Optional ambient background showreel (for direct MP4/WebM URLs configured in Admin) */}
      {bgParsed.type === 'direct' && (
        <video
          src={bgParsed.directUrl}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
      )}

      {/* Atmospheric Cinematic Lighting & Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,107,53,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(255,107,53,0.08),transparent_50%)]"
      />
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none absolute inset-0 opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#080808] to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          <div className="max-w-4xl lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#FF6B35]/30 bg-[#141414]/80 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-[#FF6B35]" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#FF6B35]">
              PRANAY EDITS STUDIO
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="mt-6 font-display text-4xl font-extrabold uppercase leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            TURNING MOMENTS INTO{' '}
            <span className="bg-gradient-to-r from-[#FF6B35] to-[#FF9B71] bg-clip-text text-transparent">
              CINEMATIC STORIES.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="mt-5 text-lg font-medium tracking-wide text-[#A1A1AA] sm:text-xl"
          >
            Creative Video Editor <span className="mx-2 text-[#FF6B35]">|</span> Visual Storyteller
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28 }}
            className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base"
          >
            Crafting high-retention reels, immersive travel films, and commercial edits where rhythm,
            sound design, and cinema-grade color work together.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#portfolio"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#FF6B35] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(255,107,53,0.35)] transition hover:bg-[#FF8559]"
            >
              <Play className="h-4 w-4 fill-current" />
              View My Work
            </a>
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141414]/80 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-[#FF6B35]/60 hover:bg-[#1A1A1A]"
            >
              Hire Me
              <ArrowDownRight className="h-4 w-4 text-[#FF6B35] transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
          </motion.div>

          {/* Studio Metrics Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.48 }}
            className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8"
          >
            <div>
              <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                {profile?.experience_years || '4+ Years'}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#A1A1AA]">Experience</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                {profile?.projects_completed || '120+'}
              </p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#A1A1AA]">Edits Delivered</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#FF6B35] sm:text-3xl">4K HDR</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#A1A1AA]">Color Pipeline</p>
            </div>
          </motion.div>
          </div>

          <div className="lg:col-span-5">
            <HeroCinemaVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
