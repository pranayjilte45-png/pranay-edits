import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

export default function TestimonialsSection({ testimonials }) {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section id="testimonials" className="relative bg-[#0D0D0D] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
            Client Voices
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            CLIENT TESTIMONIALS
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, idx) => (
            <motion.blockquote
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25) }}
              className="cinema-card flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <Quote className="h-7 w-7 text-[#FF6B35]/60" aria-hidden="true" />
                <p className="mt-4 text-sm leading-relaxed text-white/90">
                  &ldquo;{item.feedback}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-white/10 pt-4">
                <p className="font-display text-sm font-bold text-white">{item.client_name}</p>
                <p className="mt-0.5 font-mono text-xs text-[#FF6B35]">{item.project_name}</p>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
