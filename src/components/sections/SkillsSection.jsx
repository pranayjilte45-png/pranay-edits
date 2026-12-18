import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';
import { SKILLS } from '../../lib/constants';

export default function SkillsSection() {
  return (
    <section id="skills" className="relative bg-[#080808] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
              05 // Post-Production Stack
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              TOOLS &amp; CRAFT
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#A1A1AA]">
            Industry-standard editing suites combined with sound design and narrative instinct.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SKILLS.map((skill, index) => (
            <motion.div
              key={skill.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
              className="group rounded-2xl border border-white/10 bg-[#141414] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF6B35]/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#FF6B35]">
                  {skill.level}
                </span>
                <Cpu className="h-4 w-4 text-white/25 transition-colors group-hover:text-[#FF6B35]" />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-white">{skill.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{skill.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
