import { motion } from 'framer-motion';
import { Award, Clapperboard, Sparkles } from 'lucide-react';

export default function AboutSection({ profile }) {
  const fullName = profile?.full_name || 'Pranay';
  const bio =
    profile?.bio ||
    `I'm ${fullName}, the creative video editor behind PRANAY EDITS. I collaborate with creators, travel filmmakers, event organizers, and digital-first brands to transform raw footage into gripping visual stories.`;
  const philosophy =
    profile?.editing_philosophy ||
    'Every cut should earn its place. Whether it is a 20-second vertical reel or a multi-minute brand film, I focus on pacing, emotional rhythm, immersive soundscapes, and cohesive color grading.';

  return (
    <section id="about" className="relative bg-[#0D0D0D] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Profile Visual */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#141414] p-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#080808]">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={`${fullName} — Creative Video Editor`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1A1A1A] via-[#101010] to-[#080808] p-8 text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#FF6B35]/40 bg-[#FF6B35]/10 font-display text-4xl font-extrabold text-[#FF6B35]">
                      {fullName.slice(0, 2).toUpperCase()}
                    </div>
                    <p className="mt-4 font-display text-xl font-bold text-white">PRANAY EDITS</p>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      Upload your profile photo in Admin Settings
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#FF6B35]">
                    Lead Editor &amp; Colorist
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-white">{fullName}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bio & Philosophy */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
              03 // About The Editor
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              CRAFTING RHYTHM, EMOTION &amp; VISUAL IMPACT
            </h2>

            <p className="mt-6 text-base leading-relaxed text-[#A1A1AA]">{bio}</p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-[#141414] p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-[#FF6B35]" />
                Editing Philosophy
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{philosophy}</p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#141414] p-5">
                <Clapperboard className="h-5 w-5 text-[#FF6B35]" />
                <p className="mt-3 font-display text-2xl font-bold text-white">
                  {profile?.experience_years || '4+ Years'}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Hands-on post-production across reels, travel films, and commercial campaigns
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#141414] p-5">
                <Award className="h-5 w-5 text-[#FF6B35]" />
                <p className="mt-3 font-display text-2xl font-bold text-white">
                  {profile?.projects_completed || '120+'}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Client deliverables shipped on schedule with dedicated revisions
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
