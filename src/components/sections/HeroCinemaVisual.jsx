import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Film, Play, SlidersHorizontal } from 'lucide-react';
import { useCallback } from 'react';

const TIMELINE_TICKS = Array.from({ length: 24 }, (_, idx) => idx);
const FILM_SPROCKETS = Array.from({ length: 7 }, (_, idx) => idx);

export default function HeroCinemaVisual() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 22 });

  const mainX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const mainY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  const topCardX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const topCardY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const bottomCardX = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const bottomCardY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  const handleMouseMove = useCallback(
    (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
      mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.2, ease: 'easeOut' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-xl select-none py-6 sm:py-10 lg:max-w-none"
    >
      {/* Slow Glowing Orange Ambient Light */}
      <div
        aria-hidden="true"
        className="animate-hero-glow pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,107,53,0.22)_0%,rgba(255,107,53,0.06)_45%,transparent_72%)] blur-2xl"
      />

      {/* Main Floating Video Preview Frame */}
      <motion.div
        style={{ x: mainX, y: mainY }}
        className="animate-hero-float relative z-10"
      >
        <div className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#141414]/90 p-2 shadow-[0_30px_90px_rgba(0,0,0,0.9)] ring-1 ring-[#FF6B35]/15 backdrop-blur-xl transition-all duration-500 hover:border-[#FF6B35]/45 hover:shadow-[0_30px_90px_rgba(255,107,53,0.16)]">
          {/* Top Bezel Studio Strip */}
          <div className="flex items-center justify-between px-2.5 pb-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#FF6B35] shadow-[0_0_8px_#FF6B35]" />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-white/90">
                FRAME 001
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[#FF6B35]/35 bg-[#FF6B35]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-[#FF6B35]">
                4K CINEMATIC
              </span>
              <span className="hidden font-mono text-[10px] tracking-wider text-[#A1A1AA] sm:inline">
                24 FPS
              </span>
            </div>
          </div>

          {/* Cinematic Travel Sunset Viewport */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#080808]">
            <img
              src="/images/hero-main-travel.jpg"
              alt="Cinematic mountain sunset travel film frame"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />

            {/* Cinema Vignette & Warm Rim Lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-[#080808]/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(255,107,53,0.18),transparent_55%)] mix-blend-screen"
            />
            <div
              aria-hidden="true"
              className="film-grain pointer-events-none absolute inset-0 opacity-25"
            />

            {/* Subtle Corner Viewfinder Brackets */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 border-l border-t border-white/35"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 h-3.5 w-3.5 border-r border-t border-white/35"
            />

            {/* Minimal Circular Play Button */}
            <a
              href="#showreel"
              aria-label="Play featured showreel"
              className="absolute inset-0 flex items-center justify-center focus:outline-none"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-[#080808]/60 text-white shadow-[0_8px_30px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#FF6B35] group-hover:bg-[#FF6B35]/90 group-hover:shadow-[0_0_30px_rgba(255,107,53,0.5)]">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
            </a>

            {/* Bottom Overlay Label inside Frame */}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080808]/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white/90 backdrop-blur-md">
                <SlidersHorizontal className="h-3 w-3 text-[#FF6B35]" />
                COLOR GRADED
              </span>
              <span className="font-mono text-[10px] tracking-widest text-white/75">
                00:01:14:08
              </span>
            </div>
          </div>

          {/* Video Timeline-Inspired Scrub Strip */}
          <div className="mt-2 rounded-xl border border-white/5 bg-[#0B0B0B] px-3 py-2.5">
            <div className="relative flex items-center justify-between gap-1">
              {TIMELINE_TICKS.map((tick) => {
                const isMajor = tick % 4 === 0;
                const isPlayed = tick <= 13;
                return (
                  <span
                    key={tick}
                    className={`w-px rounded-full transition-colors ${
                      isMajor ? 'h-3' : 'h-1.5'
                    } ${isPlayed ? 'bg-[#FF6B35]/75' : 'bg-white/15'}`}
                  />
                );
              })}
              {/* Playhead Marker */}
              <span
                aria-hidden="true"
                className="absolute left-[56%] top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-[#FF6B35] shadow-[0_0_10px_#FF6B35]"
              />
            </div>

            <div className="mt-2 flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                V1
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[56%] rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF9B71]" />
              </div>
              <span className="font-mono text-[9px] text-[#FF6B35]">REC.709</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Thumbnail 1 (Top-Right): Film Strip + Color Graded Night Street */}
      <motion.div
        style={{ x: topCardX, y: topCardY }}
        className="animate-hero-float-alt pointer-events-auto relative z-20 mt-4 ml-auto w-56 sm:absolute sm:-right-3 sm:-top-3 sm:mt-0 sm:w-52 lg:-right-4 lg:-top-5"
      >
        <a
          href="#portfolio"
          className="group block overflow-hidden rounded-xl border border-white/15 bg-[#141414]/95 shadow-[0_18px_45px_rgba(0,0,0,0.85)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#FF6B35]/50"
        >
          {/* Subtle Film-Strip Sprocket Holes */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0A0A0A] px-2.5 py-1">
            {FILM_SPROCKETS.map((hole) => (
              <span
                key={hole}
                className="h-1 w-2.5 rounded-[1px] bg-white/20"
              />
            ))}
          </div>

          <div className="relative aspect-video w-full overflow-hidden bg-[#080808]">
            <img
              src="/images/hero-thumb-colorgrade.jpg"
              alt="Color graded night commercial scene"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <span className="absolute bottom-2 left-2.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-[#FF6B35]">
              COLOR GRADED
            </span>
          </div>

          <div className="flex items-center justify-between px-2.5 py-1.5">
            <span className="font-mono text-[9px] uppercase tracking-wider text-white/80">
              LUT // KODAK 2383
            </span>
            <Film className="h-3 w-3 text-[#FF6B35]" />
          </div>
        </a>
      </motion.div>

      {/* Floating Thumbnail 2 (Bottom-Left): Creative Filmmaker Spotlight */}
      <motion.div
        style={{ x: bottomCardX, y: bottomCardY }}
        className="animate-hero-float pointer-events-auto relative z-20 mt-3 w-52 sm:absolute sm:-bottom-4 sm:-left-4 sm:mt-0 sm:w-48 lg:-left-6"
      >
        <a
          href="#portfolio"
          className="group block overflow-hidden rounded-xl border border-white/15 bg-[#141414]/95 p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.85)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#FF6B35]/50"
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#080808]">
            <img
              src="/images/hero-thumb-spotlight.jpg"
              alt="Filmmaker spotlight silhouette frame"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute left-2 top-2 rounded bg-[#080808]/80 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-widest text-white/90">
              4K CINEMATIC
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-between px-1 pb-0.5">
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#A1A1AA]">
              CUT_02 // REEL
            </span>
            <span className="h-1.5 w-8 rounded-full bg-[#FF6B35]/80" />
          </div>
        </a>
      </motion.div>

      {/* Subtle Floating Timeline Clip Pill (Bottom-Right) */}
      <div className="animate-hero-float-alt pointer-events-none relative z-20 mt-3 ml-auto hidden w-fit items-center gap-2.5 rounded-full border border-white/15 bg-[#141414]/90 px-3.5 py-2 shadow-xl backdrop-blur-md sm:flex lg:absolute lg:-bottom-2 lg:right-4">
        <span className="flex items-end gap-0.5">
          <span className="h-2 w-0.5 rounded-full bg-[#FF6B35]" />
          <span className="h-3.5 w-0.5 rounded-full bg-[#FF6B35]" />
          <span className="h-2.5 w-0.5 rounded-full bg-[#FF6B35]" />
          <span className="h-3 w-0.5 rounded-full bg-white/50" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/85">
          TIMELINE // SYNCED
        </span>
      </div>
    </motion.div>
  );
}
