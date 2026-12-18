import { motion } from 'framer-motion';
import { ArrowUpRight, Layers } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import DynamicIcon from '../common/DynamicIcon';

export default function ServicesSection({ services, loading, onBookService }) {
  return (
    <section id="services" className="relative bg-[#080808] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
              04 // What I Deliver
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              EDITING SERVICES
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#A1A1AA]">
            Tailored post-production workflows for creators, brands, events, and filmmakers.
          </p>
        </div>

        {loading && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-2xl border border-white/10 bg-[#141414]"
              />
            ))}
          </div>
        )}

        {!loading && services.length === 0 && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#141414] p-12 text-center">
            <Layers className="h-10 w-10 text-[#FF6B35]" />
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              {!isSupabaseConfigured ? 'Connect Supabase to Load Services' : 'No Services Published Yet'}
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
              {!isSupabaseConfigured
                ? 'Run supabase/schema.sql and supabase/seed.sql in your Supabase SQL Editor, then configure .env.'
                : 'Add your editing services inside the Admin Dashboard or run supabase/seed.sql.'}
            </p>
          </div>
        )}

        {!loading && services.length > 0 && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
                className="cinema-card group flex flex-col rounded-2xl p-6 transition-all duration-300"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#FF6B35]/30 bg-[#FF6B35]/10 text-[#FF6B35] transition-colors group-hover:bg-[#FF6B35] group-hover:text-white">
                  <DynamicIcon name={service.icon} className="h-6 w-6" />
                </div>

                <h3 className="mt-5 font-display text-xl font-bold text-white">
                  {service.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A1A1AA]">
                  {service.description}
                </p>

                <button
                  type="button"
                  onClick={() => onBookService(service.title)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF6B35] transition hover:text-[#FF8559]"
                >
                  Book This Service <ArrowUpRight className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
