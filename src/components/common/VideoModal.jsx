import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import { useEffect } from 'react';
import { parseVideoUrl } from '../../utils/video';

export default function VideoModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const parsed = parseVideoUrl(project.video_url);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-label={`Video preview: ${project.title}`}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#141414] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#FF6B35]">
                {project.category}
              </span>
              <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                {project.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video preview"
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#A1A1AA] transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative aspect-video w-full bg-black">
            {parsed.type === 'direct' ? (
              <video
                src={parsed.directUrl}
                poster={project.thumbnail_url || undefined}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              />
            ) : parsed.type === 'youtube' || parsed.type === 'vimeo' || parsed.type === 'gdrive' ? (
              <iframe
                src={parsed.embedUrl}
                title={project.title}
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-sm text-[#A1A1AA]">
                  This video is hosted externally and cannot be embedded inline.
                </p>
                {parsed.embedUrl && (
                  <a
                    href={parsed.embedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF8559]"
                  >
                    Watch External Video <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="p-5">
            <p className="text-sm leading-relaxed text-[#A1A1AA]">{project.description}</p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
