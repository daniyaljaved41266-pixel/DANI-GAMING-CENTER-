import { useState, FormEvent } from 'react';
import { Check, Mail, MapPin, MessageSquare, Send } from 'lucide-react';
import { ContactFormData } from '../types/gaming';

interface ContactSectionProps {
  onNotify: (message: string) => void;
}

const INITIAL_FORM: ContactFormData = {
  name: '',
  email: '',
  topic: 'General Inquiry',
  message: '',
};

export function ContactSection({ onNotify }: ContactSectionProps) {
  const [form, setForm] = useState<ContactFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const next: Partial<Record<keyof ContactFormData, string>> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 12) {
      next.message = 'Please share a brief message (at least 12 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
    onNotify('Message sent to the DANI GAMING CENTER team.');
  };

  return (
    <section
      id="contact-us"
      className="border-t border-white/10 bg-[#08080A] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Info column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#FF3B47]">Contact Us</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-wide text-white sm:text-5xl text-balance">
              Reach the Studio Team
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-zinc-400">
              Suggest a new genre, report a gameplay bug, or inquire about featured collaborations. Every note goes straight to our platform crew.
            </p>

            <div className="mt-9 space-y-5 border-t border-white/10 pt-8 text-sm">
              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
                <div>
                  <p className="font-medium text-white">Direct Email</p>
                  <p className="mt-0.5 text-zinc-400">hello@danigaming.studio</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
                <div>
                  <p className="font-medium text-white">Community Desk</p>
                  <p className="mt-0.5 text-zinc-400">Response within 24 hours on business days</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E50914]" />
                <div>
                  <p className="font-medium text-white">Global Platform</p>
                  <p className="mt-0.5 text-zinc-400">Hosted online for players worldwide</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form column */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-white/10 bg-[#121216] p-6 sm:p-8">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E50914]/40 bg-[#E50914]/15 text-[#FF3B47]">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-3xl font-bold tracking-wide text-white">
                    Message Received
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-zinc-400">
                    Thanks for reaching out, {form.name}. We will review your note about{' '}
                    <span className="text-white">{form.topic}</span> and reply to{' '}
                    <span className="text-white">{form.email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(INITIAL_FORM);
                      setSubmitted(false);
                    }}
                    className="mt-6 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#E50914] cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-zinc-300">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: undefined });
                        }}
                        placeholder="Alex Mercer"
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0F] px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E50914]"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-[#FF4D58]">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-zinc-300">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-white/12 bg-[#0B0B0F] px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E50914]"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-[#FF4D58]">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                      className="w-full rounded-lg border border-white/12 bg-[#0B0B0F] px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-[#E50914]"
                    >
                      <option>General Inquiry</option>
                      <option>Game Suggestion</option>
                      <option>Bug Report</option>
                      <option>Partnership & Media</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: undefined });
                      }}
                      placeholder="Tell us what you are looking for or which game you would love to see next."
                      className="w-full resize-none rounded-lg border border-white/12 bg-[#0B0B0F] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E50914]"
                    />
                    {errors.message && (
                      <p className="mt-1.5 text-xs text-[#FF4D58]">{errors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="glow-red glow-red-hover inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E50914] px-6 py-3 text-sm font-semibold text-white hover:bg-[#FF1E2B] sm:w-auto cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
