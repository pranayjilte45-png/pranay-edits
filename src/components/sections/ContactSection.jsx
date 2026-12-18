import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BUDGET_RANGES, PROJECT_CATEGORIES } from '../../lib/constants';
import { sendInquiryNotification } from '../../lib/emailjs';
import { isSupabaseConfigured } from '../../lib/supabase';
import { submitInquiry } from '../../services/portfolioApi';
import { validateInquiryForm } from '../../utils/validation';
import { isSafeHttpUrl } from '../../utils/video';

const INITIAL_FORM = {
  client_name: '',
  email: '',
  project_type: PROJECT_CATEGORIES[0],
  budget: BUDGET_RANGES[1],
  message: '',
};

export default function ContactSection({ profile, preselectedCategory }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState(null); // { type: 'success' | 'error', message: string, note?: string }
  const lastSubmissionRef = useRef({ signature: '', timestamp: 0 });

  useEffect(() => {
    if (preselectedCategory) {
      setForm((prev) => ({ ...prev, project_type: preselectedCategory }));
    }
  }, [preselectedCategory]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { isValid, errors: validationErrors, sanitized } = validateInquiryForm(form);
    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    // Prevent duplicate submissions within 20 seconds or identical repeated payloads
    const signature = JSON.stringify(sanitized).toLowerCase();
    const now = Date.now();
    if (
      lastSubmissionRef.current.signature === signature &&
      now - lastSubmissionRef.current.timestamp < 60000
    ) {
      setSubmitState({
        type: 'error',
        message: 'This inquiry was already submitted. Please wait before sending it again.',
      });
      return;
    }

    if (!isSupabaseConfigured) {
      setSubmitState({
        type: 'error',
        message:
          'Backend database is not configured yet. Please configure Supabase credentials in .env or reach out via direct social links.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitState(null);

    try {
      // 1. Always persist inquiry to PostgreSQL first (source of truth)
      await submitInquiry(sanitized);
      lastSubmissionRef.current = { signature, timestamp: Date.now() };

      // 2. Attempt EmailJS notification (never fails the inquiry if email fails)
      const emailResult = await sendInquiryNotification(sanitized);

      setForm(INITIAL_FORM);
      setErrors({});
      setSubmitState({
        type: 'success',
        message: 'Inquiry received! Your project brief has been saved and I will respond shortly.',
        note:
          !emailResult.sent && !emailResult.skipped
            ? 'Note: Instant email alert could not be dispatched, but your inquiry is safely stored in my dashboard.'
            : undefined,
      });
    } catch (err) {
      setSubmitState({
        type: 'error',
        message: err?.message || 'Unable to submit your inquiry right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const contactChannels = [
    {
      label: 'WhatsApp',
      value: isSafeHttpUrl(profile?.whatsapp_url) ? 'Chat on WhatsApp' : 'Configure in Admin',
      href: isSafeHttpUrl(profile?.whatsapp_url) ? profile.whatsapp_url : null,
      icon: MessageCircle,
      external: true,
    },
    {
      label: 'Instagram',
      value: isSafeHttpUrl(profile?.instagram_url) ? '@pranay.edits' : 'Configure in Admin',
      href: isSafeHttpUrl(profile?.instagram_url) ? profile.instagram_url : null,
      icon: Instagram,
      external: true,
    },
    {
      label: 'Email',
      value: profile?.contact_email || 'Configure in Admin',
      href: profile?.contact_email ? `mailto:${profile.contact_email}` : null,
      icon: Mail,
      external: false,
    },
    {
      label: 'LinkedIn',
      value: isSafeHttpUrl(profile?.linkedin_url) ? 'Connect on LinkedIn' : 'Configure in Admin',
      href: isSafeHttpUrl(profile?.linkedin_url) ? profile.linkedin_url : null,
      icon: Linkedin,
      external: true,
    },
  ];

  return (
    <section id="contact" className="relative bg-[#0D0D0D] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Column: Direct Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF6B35]">
              06 // Let&apos;s Collaborate
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              START A PROJECT
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
              Have raw footage waiting to become a high-impact story? Share your vision, timeline,
              and budget below — I&apos;ll reply within 24 hours.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {contactChannels.map((channel) => {
                const Icon = channel.icon;
                const content = (
                  <div className="flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FF6B35]/30 bg-[#FF6B35]/10 text-[#FF6B35]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                        {channel.label}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-white">{channel.value}</p>
                    </div>
                  </div>
                );

                return channel.href ? (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target={channel.external ? '_blank' : undefined}
                    rel={channel.external ? 'noopener noreferrer' : undefined}
                    className="rounded-xl border border-white/10 bg-[#141414] p-4 transition hover:border-[#FF6B35]/60 hover:bg-[#191919]"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={channel.label}
                    className="rounded-xl border border-white/5 bg-[#141414]/60 p-4 opacity-70"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-white/10 bg-[#141414] p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="client_name" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Client Name *
                  </label>
                  <input
                    id="client_name"
                    name="client_name"
                    type="text"
                    value={form.client_name}
                    onChange={handleChange}
                    placeholder="Alex Rivera"
                    required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#A1A1AA]/40 focus:border-[#FF6B35] focus:outline-none"
                  />
                  {errors.client_name && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.client_name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="alex@studio.com"
                    required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#A1A1AA]/40 focus:border-[#FF6B35] focus:outline-none"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="project_type" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Project Category *
                  </label>
                  <select
                    id="project_type"
                    name="project_type"
                    value={form.project_type}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  >
                    {[...PROJECT_CATEGORIES, 'Instagram Reels Editing', 'Cinematic Video Editing', 'Travel Editing', 'Event Editing', 'Promotional Editing', 'Other'].map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                  {errors.project_type && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.project_type}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="budget" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Budget Range *
                  </label>
                  <select
                    id="budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  >
                    {BUDGET_RANGES.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                  {errors.budget && <p className="mt-1.5 text-xs text-red-400">{errors.budget}</p>}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Project Description *
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your footage, desired style, reference links, and delivery deadline..."
                  required
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white placeholder-[#A1A1AA]/40 focus:border-[#FF6B35] focus:outline-none"
                />
                {errors.message && <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>}
              </div>

              {submitState && (
                <div
                  role="status"
                  className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                    submitState.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-red-500/40 bg-red-500/10 text-red-200'
                  }`}
                >
                  {submitState.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  )}
                  <div>
                    <p>{submitState.message}</p>
                    {submitState.note && (
                      <p className="mt-1 text-xs opacity-80">{submitState.note}</p>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B35] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(255,107,53,0.3)] transition hover:bg-[#FF8559] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending Inquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" /> Send Project Inquiry
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
