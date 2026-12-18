import { motion } from 'framer-motion';
import { Clapperboard, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseVideoUrl } from '../../utils/video';

export default function ShowreelSection({ profile }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const showreelUrl = profile?.showreel_url?.trim() || '';
  const thumbnailUrl = profile?.showreel_thumbnail_url?.trim() || '';
  const parsed = parseVideoUrl(showreelUrl);

  const togglePlayPause = () => {
    if (parsed.type === 'direct' && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (parsed.type === 'youtube' || parsed.type === 'vimeo' || parsed.type === 'gdrive') {
      setIsPlaying((prev) => !prev);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted((prev) => !prev);
  };

  return (
    <section id="showreel" className="relative bg-[#080808] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
              01 // Featured Reel
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              MASTER SHOWREEL
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#A1A1AA]">
            A curated montage of rhythm cuts, visual storytelling, sound design, and color grading.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="relative mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#141414] shadow-[0_25px_70px_rgba(0,0,0,0.75)]"
        >
          <div className="relative aspect-video w-full bg-[#0d0d0d]">
            {!showreelUrl || parsed.type === 'invalid' ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                {thumbnailUrl && (
                  <img
                    src={thumbnailUrl}
                    alt="Showreel Poster"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div className="relative z-10 flex max-w-md flex-col items-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#FF6B35]/40 bg-[#080808]/90 text-[#FF6B35]">
                    <Clapperboard className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-white">
                    Showreel Ready for Upload
                  </h3>
                  <p className="mt-2 text-sm text-[#A1A1AA]">
                    Set your YouTube, Vimeo, or MP4 showreel URL inside the Admin Dashboard under
                    Profile Settings to stream it here.
                  </p>
                  <Link
                    to="/admin"
                    className="mt-5 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-[#FF6B35] hover:text-[#FF6B35]"
                  >
                    Configure in Admin
                  </Link>
                </div>
              </div>
            ) : parsed.type === 'direct' ? (
              <>
                <video
                  ref={videoRef}
                  src={parsed.directUrl}
                  poster={thumbnailUrl || undefined}
                  playsInline
                  preload="metadata"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  className="h-full w-full object-cover"
                />
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label="Play showreel"
                    className="absolute inset-0 flex items-center justify-center bg-black/40 transition hover:bg-black/30"
                  >
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FF6B35] text-white shadow-[0_0_40px_rgba(255,107,53,0.5)] transition-transform hover:scale-105">
                      <Play className="ml-1 h-8 w-8 fill-current" />
                    </span>
                  </button>
                )}
              </>
            ) : isPlaying ? (
              <iframe
                src={parsed.embedUrl}
                title="PRANAY EDITS Showreel"
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <div className="relative h-full w-full">
                {(thumbnailUrl || parsed.thumbnailFallback) && (
                  <img
                    src={thumbnailUrl || parsed.thumbnailFallback}
                    alt="PRANAY EDITS Showreel Thumbnail"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20" />
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label="Play showreel"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FF6B35] text-white shadow-[0_0_40px_rgba(255,107,53,0.55)] transition-transform hover:scale-105">
                    <Play className="ml-1 h-8 w-8 fill-current" />
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/90">
                    Click to Play Showreel
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Player Control Bar */}
          {showreelUrl && parsed.type !== 'invalid' && (
            <div className="flex items-center justify-between border-t border-white/10 bg-[#141414] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause showreel' : 'Play showreel'}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#FF8559]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" /> Play
                    </>
                  )}
                </button>

                {parsed.type === 'direct' && (
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute showreel' : 'Mute showreel'}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-white"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5" /> Muted
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" /> Sound On
                      </>
                    )}
                  </button>
                )}
              </div>

              <span className="font-mono text-xs text-[#A1A1AA]">
                PRANAY EDITS // SHOWREEL
              </span>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
