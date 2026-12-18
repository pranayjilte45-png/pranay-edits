import { AnimatePresence, motion } from 'framer-motion';
import { Film, Lock, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const NAV_LINKS = [
  { label: 'Showreel', href: '#showreel' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => setMobileOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#080808]/90 backdrop-blur-xl'
          : 'bg-gradient-to-b from-[#080808]/90 to-transparent'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8"
      >
        <a
          href="#home"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#FF6B35]/40 bg-[#141414] text-[#FF6B35] transition-transform duration-300 group-hover:scale-105">
            <Film className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-wider text-white sm:text-xl">
            PRANAY <span className="text-[#FF6B35]">EDITS</span>
          </span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#141414] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] transition hover:border-white/25 hover:text-white"
            title="Admin Dashboard"
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>
          <a
            href="#contact"
            className="rounded-full bg-[#FF6B35] px-5 py-2 text-sm font-semibold text-white shadow-[0_0_25px_rgba(255,107,53,0.3)] transition hover:bg-[#FF8559]"
          >
            Hire Me
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#141414] text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-b border-white/10 bg-[#080808]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-6 pt-2">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  className="rounded-lg px-3 py-3 text-base font-medium text-[#A1A1AA] transition hover:bg-white/5 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-4">
                <a
                  href="#contact"
                  onClick={handleLinkClick}
                  className="flex-1 rounded-full bg-[#FF6B35] px-5 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Hire Me
                </a>
                <Link
                  to="/admin"
                  onClick={handleLinkClick}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-4 py-2.5 text-sm font-medium text-[#A1A1AA]"
                >
                  <Lock className="h-4 w-4" />
                  Admin
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
