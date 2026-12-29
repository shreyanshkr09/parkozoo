import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

export const ContactPage: React.FC = () => {
  const { t } = usePreferences();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const faqs = [
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq3Q'), a: t('faq3A') },
    { q: t('faq4Q'), a: t('faq4A') },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="pb-20 space-y-12">
      {/* Header */}
      <section className="panel-forest rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-[#86DC1A]/15 blur-3xl" />
        <div className="relative max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#A8F542]">
            <Sparkles className="h-3.5 w-3.5" /> {t('contactEyebrow')}
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold">{t('contactTitle')}</h1>
          <p className="text-sm sm:text-base text-emerald-100/85">{t('contactSubtitle')}</p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="https://github.com/shreyanshkr09"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-[#86DC1A] hover:text-[#0D2615] hover:border-[#86DC1A] transition-colors"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/shreyansh-kumar-546479381"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-[#86DC1A] hover:text-[#0D2615] hover:border-[#86DC1A] transition-colors"
            >
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: Phone,
            title: t('contactPhoneTitle'),
            val: t('contactPhoneVal'),
            sub: t('contactPhoneSub'),
          },
          {
            icon: Mail,
            title: t('contactEmailTitle'),
            val: t('contactEmailVal'),
            sub: t('contactEmailSub'),
          },
          {
            icon: MapPin,
            title: t('contactLocationTitle'),
            val: t('contactLocationVal'),
            sub: t('contactLocationSub'),
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-elevated rounded-3xl p-6 space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFFBE0] text-[#14532D]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5A7061]">
                  {item.title}
                </p>
                <p className="mt-1 font-display text-lg font-extrabold text-[#0D2114]">{item.val}</p>
                <p className="mt-0.5 text-xs text-[#5A7061]">{item.sub}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Form + FAQ */}
      <section className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Form */}
        <div className="lg:col-span-7 card-elevated rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-extrabold text-[#0D2114]">
            {t('contactFormTitle')}
          </h2>

          {submitted ? (
            <div className="rounded-2xl border border-[#BBE583] bg-[#F2F9EB] p-6 space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#14532D] text-[#A8F542]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-xl font-extrabold text-[#0D2114]">
                  {t('contactSentTitle')}
                </h3>
                <p className="text-sm text-[#365441]">{t('contactSentDesc')}</p>
              </div>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="btn-lime-pill px-6 py-2.5 text-sm cursor-pointer"
              >
                {t('contactSendAnother')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#23432F] mb-1.5">
                    {t('contactName')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('contactNamePh')}
                    className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-4 py-3 text-sm text-[#0D2114] outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#23432F] mb-1.5">
                    {t('contactEmail')}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('contactEmailPh')}
                    className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-4 py-3 text-sm text-[#0D2114] outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#23432F] mb-1.5">
                  {t('contactTopic')}
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-4 py-3 text-sm text-[#0D2114] outline-none focus:border-[#14532D] cursor-pointer"
                >
                  <option value="general">{t('contactTopicGeneral')}</option>
                  <option value="booking">{t('contactTopicBooking')}</option>
                  <option value="group">{t('contactTopicGroup')}</option>
                  <option value="feedback">{t('contactTopicFeedback')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#23432F] mb-1.5">
                  {t('contactMsg')}
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('contactMsgPh')}
                  className="w-full rounded-xl border border-[#DCE6DD] bg-[#F8FBF6] px-4 py-3 text-sm text-[#0D2114] outline-none focus:border-[#14532D]"
                />
              </div>

              <button
                type="submit"
                className="btn-lime-pill inline-flex items-center gap-2 px-7 py-3 text-sm cursor-pointer"
              >
                <Send className="h-4 w-4" /> {t('contactSendBtn')}
              </button>
            </form>
          )}
        </div>

        {/* FAQ */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-[#0D2114]">{t('faqTitle')}</h2>
          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={idx} className="card-elevated rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-bold text-[#0D2114] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#14532D] transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-4 pb-4 text-xs leading-relaxed text-[#52695B] border-t border-[#EEF4EE] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
