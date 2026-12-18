import { Film, Instagram, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isSafeHttpUrl } from '../../utils/video';

export default function Footer({ profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#080808] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FF6B35]/40 bg-[#141414] text-[#FF6B35]">
                <Film className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-wider text-white">
                PRANAY <span className="text-[#FF6B35]">EDITS</span>
              </span>
            </div>
            <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
              Turning moments into cinematic stories. Freelance video editing, motion graphics, and color grading.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isSafeHttpUrl(profile?.whatsapp_url) && (
              <a
                href={profile.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-[#A1A1AA] transition hover:border-[#FF6B35] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            )}
            {isSafeHttpUrl(profile?.instagram_url) && (
              <a
                href={profile.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-[#A1A1AA] transition hover:border-[#FF6B35] hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
            )}
            {isSafeHttpUrl(profile?.linkedin_url) && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-[#A1A1AA] transition hover:border-[#FF6B35] hover:text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {profile?.contact_email && (
              <a
                href={`mailto:${profile.contact_email}`}
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#141414] text-[#A1A1AA] transition hover:border-[#FF6B35] hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>&copy; {year} PRANAY EDITS. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#portfolio" className="hover:text-white">
              Portfolio
            </a>
            <a href="#services" className="hover:text-white">
              Services
            </a>
            <a href="#contact" className="hover:text-white">
              Contact
            </a>
            <Link to="/admin" className="hover:text-[#FF6B35]">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
