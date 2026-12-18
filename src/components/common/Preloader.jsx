import { AnimatePresence, motion } from 'framer-motion';
import { Clapperboard } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 750);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080808]"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FF6B35]/40 bg-[#141414] shadow-[0_0_40px_rgba(255,107,53,0.2)]">
              <Clapperboard className="h-8 w-8 text-[#FF6B35]" />
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-ping rounded-full bg-[#FF6B35]" />
            </div>
            <div className="text-center">
              <p className="font-display text-lg font-bold tracking-[0.25em] text-white">
                PRANAY <span className="text-[#FF6B35]">EDITS</span>
              </p>
              <div className="mt-2 h-0.5 w-32 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
                  className="h-full w-1/2 bg-[#FF6B35]"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
