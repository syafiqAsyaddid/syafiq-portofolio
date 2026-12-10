import React, { useEffect, useRef, useState } from 'react';
import {
  IconMail,
  IconCopy,
  IconCheck,
  IconSend,
  IconReboot,
} from '../ui/RetroIcons';
import { CipherText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

export default function ContactSection({
  profile,
  onRebootToTop,
  ambientMotionPaused = false,
}) {
  const sectionRef = useRef(null);
  const dishRef = useRef(null);
  const isInView = useInViewport(sectionRef, 0.08);
  const [dishLocked, setDishLocked] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: 'Web Developer Internship',
    message: '',
  });
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Scanning Mechanical Satellite Dish
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || ambientMotionPaused || !isInView) return;

    let rafId;
    let t = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      if (dishRef.current) {
        const angle = dishLocked || status === 'loading' ? 22 : Math.sin(t * 1.35) * 26;
        dishRef.current.style.transform = `rotate(${angle.toFixed(1)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, ambientMotionPaused, dishLocked, status]);

  const handleCopyEmail = async () => {
    soundEngine.playChime();
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.contact.email}`;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setDishLocked(true);
    if (status === 'error') {
      setStatus('idle');
      setStatusMessage('');
    }
  };

  const mailtoHref = `mailto:${profile.contact.email}?subject=${encodeURIComponent(
    `[${formData.projectType}] Inquiry from ${formData.name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${formData.name}\nEmail: ${formData.email}\nProject Type: ${formData.projectType}\n\n${formData.message}`
  )}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      soundEngine.playKeyDown(-30);
      setStatus('error');
      setStatusMessage(
        'Please complete your name, valid email address, and message brief before opening your email client.'
      );
      return;
    }

    soundEngine.playChime();

    if (profile.contact.formEndpoint) {
      setStatus('loading');
      setStatusMessage('Sending inquiry...');
      try {
        const res = await fetch(profile.contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error('Endpoint returned non-200 status');
        setStatus('success');
        setStatusMessage('Message delivered successfully.');
        setFormData({
          name: '',
          email: '',
          projectType: 'Web Developer Internship',
          message: '',
        });
        return;
      } catch {
        setStatus('error');
        setStatusMessage(
          'Could not reach endpoint. Click "Open Email Draft" below or message directly via WhatsApp / Copy Email.'
        );
        return;
      }
    }

    setStatus('success');
    setStatusMessage(
      `Email draft prepared for ${profile.contact.email}. Opening your default mail app, or use "Open Email Draft" / WhatsApp below.`
    );
    window.location.href = mailtoHref;
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative bg-[#EEF2F7] pt-14 sm:pt-20 pb-36 sm:pb-28 px-4 sm:px-8 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto space-y-10 sm:space-y-12">
        {/* Studio Terminal Window: SEND_MESSAGE.EXE */}
        <div className="bg-[#D5DBE6] border-[4px] border-[#111111] rounded-2xl shadow-[6px_6px_0px_#111111] sm:shadow-[12px_12px_0px_#111111] overflow-hidden">
          <div className="bg-[#1246B5] text-[#FFFFFF] border-b-[4px] border-[#111111] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <IconMail className="w-5 h-5 shrink-0" />
              <CipherText
                text="SEND_MESSAGE.EXE"
                className="font-mono-code text-xs sm:text-sm font-bold tracking-wider truncate"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-[#14181F] border border-[#FFFFFF] rounded">
                <svg viewBox="0 0 32 28" className="w-6 h-5">
                  <path d="M12 24H20M16 17V24" stroke="#E2E6EE" strokeWidth="2.5" strokeLinecap="round" />
                  <g ref={dishRef} style={{ transformOrigin: '16px 17px' }}>
                    <path d="M6 12 Q16 22 26 12 Z" fill="#FFD026" stroke="#FFFFFF" strokeWidth="1.5" />
                    <line x1="16" y1="12" x2="16" y2="5" stroke="#1FD655" strokeWidth="2" />
                    <circle cx="16" cy="5" r="2" fill="#FF4D38" />
                  </g>
                </svg>
                <span className="font-mono-code text-[9px] font-bold text-[#1FD655]">
                  {dishLocked || status === 'loading' ? 'TX LOCK' : 'SCAN'}
                </span>
              </div>
              <span className="px-2 py-0.5 bg-[#D5DBE6] text-[#111111] border-2 border-[#111111] font-mono-code text-xs font-bold">
                _
              </span>
              <span className="px-2 py-0.5 bg-[#1FD655] text-[#111111] border-2 border-[#111111] font-mono-code text-xs font-bold">
                OK
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            {/* LEFT COLUMN (5 cols): Collaboration Pitch & Direct Channels */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6 bg-[#E2E6EE] border-[3px] border-[#111111] rounded-xl p-5 sm:p-6 shadow-[4px_4px_0px_#111111] sm:shadow-[6px_6px_0px_#111111]">
              <div className="space-y-4">
                <h2
                  id="contact-heading"
                  className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] leading-tight"
                >
                  Looking for a Web Developer Intern or project collaborator?
                </h2>

                <div className="inline-block px-3 py-1 bg-[#1FD655] border-2 border-[#111111] rounded-md font-mono-code text-[11px] font-bold text-[#111111]">
                  STATUS: {profile.availability}
                </div>

                <p className="text-sm sm:text-base text-[#111111] font-medium leading-relaxed">
                  Open to web development internships and full-stack collaborations using Laravel, PHP, React, Next.js, FastAPI, PostgreSQL/PostGIS, Leaflet.js, and SEO/analytics. Copy my email, reach me on WhatsApp, or compose a message draft here.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="brutalist-btn w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 py-3 min-h-[48px] bg-[#FFD026] text-[#111111] border-[2.5px] border-[#111111] rounded-xl font-mono-code text-xs font-bold"
                >
                  <span className="break-all text-left">{profile.contact.email}</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFFFF] border border-[#111111] rounded font-mono-code text-[10px] font-bold shrink-0">
                    {copiedEmail ? (
                      <>
                        <IconCheck className="w-3.5 h-3.5" /> COPIED
                      </>
                    ) : (
                      <>
                        <IconCopy className="w-3.5 h-3.5" /> COPY EMAIL
                      </>
                    )}
                  </span>
                </button>

                <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
                  <a
                    href={profile.contact.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] bg-[#1FD655] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>WhatsApp</span>
                    <span className="font-mono-code text-[10px] font-bold shrink-0">CHAT</span>
                  </a>

                  <a
                    href={profile.contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] bg-[#19B5FE] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>LinkedIn</span>
                    <span className="font-mono-code text-[10px] font-bold shrink-0">LINK</span>
                  </a>

                  <a
                    href={profile.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>GitHub</span>
                    <span className="font-mono-code text-[10px] font-bold shrink-0">CODE</span>
                  </a>

                  <a
                    href={`mailto:${profile.contact.email}`}
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] bg-[#FF85B3] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>Direct Email</span>
                    <span className="font-mono-code text-[10px] font-bold shrink-0">MAIL</span>
                  </a>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (7 cols): Interactive Email Draft & Brief Composer */}
            <div className="lg:col-span-7 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-xl p-5 sm:p-7 shadow-[4px_4px_0px_#111111] sm:shadow-[6px_6px_0px_#111111]">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono-code text-xs font-bold uppercase text-[#111111] mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#EEF2F7] border-2 border-[#111111] rounded-lg font-sans text-sm font-medium text-[#111111] placeholder:text-[#111111]/50"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono-code text-xs font-bold uppercase text-[#111111] mb-1.5"
                    >
                      Your Email *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="email@example.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#EEF2F7] border-2 border-[#111111] rounded-lg font-sans text-sm font-medium text-[#111111] placeholder:text-[#111111]/50"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-project-type"
                    className="block font-mono-code text-xs font-bold uppercase text-[#111111] mb-1.5"
                  >
                    Inquiry / Role Type
                  </label>
                  <select
                    id="contact-project-type"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#EEF2F7] border-2 border-[#111111] rounded-lg font-sans text-sm font-bold text-[#111111]"
                  >
                    <option value="Web Developer Internship">
                      Web Developer Internship
                    </option>
                    <option value="Web Application (Laravel / Next.js / React)">
                      Web Application (Laravel / Next.js / React)
                    </option>
                    <option value="AI / ML Web Integration (FastAPI / React)">
                      AI / ML Web Integration (FastAPI / React)
                    </option>
                    <option value="Interactive Map / GIS Platform">
                      Interactive Map / GIS Platform
                    </option>
                    <option value="Company Profile & Booking Website">
                      Company Profile &amp; Booking Website
                    </option>
                    <option value="UI/UX Design & Front-End Build">
                      UI/UX Design &amp; Front-End Build
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono-code text-xs font-bold uppercase text-[#111111] mb-1.5"
                  >
                    Brief / Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Share role details, interview schedule, or project scope..."
                    className="w-full px-3.5 py-2.5 bg-[#EEF2F7] border-2 border-[#111111] rounded-lg font-sans text-sm font-medium text-[#111111] placeholder:text-[#111111]/50"
                  />
                </div>

                {status !== 'idle' && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`p-3.5 border-2 border-[#111111] rounded-xl font-mono-code text-xs font-bold space-y-2 ${
                      status === 'error'
                        ? 'bg-[#FF4D38] text-[#FFFFFF]'
                        : status === 'loading'
                        ? 'bg-[#FFD026] text-[#111111]'
                        : 'bg-[#1FD655] text-[#111111]'
                    }`}
                  >
                    <p>{statusMessage}</p>
                    {(status === 'success' || status === 'error') &&
                      !profile.contact.formEndpoint && (
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded font-mono-code text-[11px] font-bold uppercase"
                        >
                          <span>OPEN EMAIL DRAFT</span>
                        </a>
                      )}
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="brutalist-btn inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-xl font-mono-code text-xs sm:text-sm font-bold uppercase"
                  >
                    <IconSend className="w-4 h-4" />
                    <span>
                      {status === 'loading'
                        ? 'SENDING...'
                        : profile.contact.formEndpoint
                        ? 'SEND MESSAGE'
                        : 'COMPOSE & OPEN EMAIL'}
                    </span>
                  </button>

                  <span className="font-mono-code text-[11px] font-bold text-[#111111]/75">
                    * Required fields
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Studio Footer & Clean Reboot Trigger (Zero AI rationale leaks!) */}
        <div className="bg-[#1B2028] text-[#FFFFFF] border-[3px] border-[#111111] rounded-2xl p-4 sm:p-6 shadow-[5px_5px_0px_#111111] sm:shadow-[8px_8px_0px_#111111] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-mono-code text-xs sm:text-sm font-bold text-[#FFD026]">
              SYAFIQ FATHINAS SYADDID // BOGOR, INDONESIA
            </div>
            <p className="font-mono-code text-xs text-[#E2E6EE]">
              Full-Stack Web Developer Intern Candidate | IPB University D4 Software Engineering
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPortalDive();
              onRebootToTop?.();
            }}
            className="brutalist-btn inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] bg-[#FF4D38] text-[#FFFFFF] border-2 border-[#111111] rounded-xl font-mono-code text-xs font-bold uppercase shrink-0"
          >
            <IconReboot className="w-4 h-4" />
            <span>BACK TO STUDIO DESK</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
