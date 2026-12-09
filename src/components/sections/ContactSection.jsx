import React, { useEffect, useRef, useState } from 'react';
import {
  IconMail,
  IconCopy,
  IconCheck,
  IconSend,
  IconReboot,
  IconModules,
} from '../ui/RetroIcons';
import { CipherText } from '../ui/KineticText';
import { soundEngine } from '../../utils/soundEngine';
import { useInViewport } from '../../hooks/useInViewport';

export default function ContactSection({
  profile,
  onRebootToTop,
  onOpenSpecsModal,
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

  // Scanning Mechanical Satellite Dish (Locks onto form when typing/submitting)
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      soundEngine.playKeyDown(-30);
      setStatus('error');
      setStatusMessage(
        'Validation Error: Please enter your name, a valid email address, and your project brief before sending.'
      );
      return;
    }

    soundEngine.playChime();
    setStatus('loading');
    setStatusMessage('Transmitting message packet...');

    if (profile.contact.formEndpoint) {
      try {
        const res = await fetch(profile.contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData),
        });
        if (!res.ok) throw new Error('Endpoint returned non-200 status');
        setStatus('success');
        setStatusMessage(
          'Transmission received! Your project inquiry has been delivered.'
        );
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
          'Network Error: Could not reach the configured form endpoint. Use the Launch Email Client button below or copy the email directly.'
        );
        return;
      }
    }

    setTimeout(() => {
      setStatus('success');
      setStatusMessage(
        `Transmission formatted for ${profile.contact.email}. Click "Launch Email Client" below to open your email app directly.`
      );
    }, 450);
  };

  const mailtoHref = `mailto:${profile.contact.email}?subject=${encodeURIComponent(
    `[${formData.projectType}] Inquiry from ${formData.name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${formData.name}\nEmail: ${formData.email}\nProject Type: ${formData.projectType}\n\n${formData.message}`
  )}`;

  return (
    <footer
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative bg-blueprint-grid pt-16 sm:pt-24 pb-28 px-4 sm:px-8 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto space-y-12">
        {/* OS Dialog Window: Send_Message.exe */}
        <div className="bg-[#D5DBE6] border-[4px] border-[#111111] rounded-2xl shadow-[6px_6px_0px_#111111] sm:shadow-[12px_12px_0px_#111111] overflow-hidden">
          <div className="bg-[#1246B5] text-[#FFFFFF] border-b-[4px] border-[#111111] px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <IconMail className="w-5 h-5 shrink-0" />
              <CipherText
                text="C:\SYSTEM\SEND_MESSAGE.EXE"
                className="font-pixel text-xs sm:text-sm font-bold tracking-wider truncate"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
              {/* Scanning Mechanical Satellite Dish */}
              <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-[#14181F] border border-[#FFFFFF] rounded">
                <svg viewBox="0 0 32 28" className="w-6 h-5">
                  <path d="M12 24H20M16 17V24" stroke="#E2E6EE" strokeWidth="2.5" strokeLinecap="round" />
                  <g ref={dishRef} style={{ transformOrigin: '16px 17px' }}>
                    <path d="M6 12 Q16 22 26 12 Z" fill="#FFD026" stroke="#FFFFFF" strokeWidth="1.5" />
                    <line x1="16" y1="12" x2="16" y2="5" stroke="#1FD655" strokeWidth="2" />
                    <circle cx="16" cy="5" r="2" fill="#FF4D38" />
                  </g>
                </svg>
                <span className="font-pixel text-[8px] text-[#1FD655]">
                  {dishLocked || status === 'loading' ? 'TX LOCK' : 'SCAN'}
                </span>
              </div>
              <span className="px-2 py-0.5 bg-[#D5DBE6] text-[#111111] border-2 border-[#111111] font-mono-code text-xs font-bold">
                _
              </span>
              <span className="px-2 py-0.5 bg-[#FF4D38] text-[#FFFFFF] border-2 border-[#111111] font-mono-code text-xs font-bold">
                OK
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
            {/* LEFT COLUMN (5 cols): Collaboration Pitch & Direct Channels */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6 bg-[#E2E6EE] border-[3px] border-[#111111] rounded-xl p-5 sm:p-6 shadow-[4px_4px_0px_#111111] sm:shadow-[6px_6px_0px_#111111]">
              <div className="space-y-4">
                {/* Heading leads directly without an eyebrow pill or pulsing dot */}
                <h2
                  id="contact-heading"
                  className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111111] leading-tight"
                >
                  Looking for a Web Developer Intern or project collaborator?
                </h2>

                <div className="inline-block px-3 py-1 bg-[#1FD655] border-2 border-[#111111] rounded-md font-pixel text-[10px] font-bold text-[#111111]">
                  STATUS: {profile.availability}
                </div>

                <p className="text-sm sm:text-base text-[#111111] font-medium leading-relaxed">
                  Open to web development internships and full-stack collaborations using Laravel, PHP, React, Next.js, FastAPI, PostgreSQL/PostGIS, Leaflet.js, and SEO/analytics. Copy my email, reach me on WhatsApp, or send a note here.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="brutalist-btn w-full flex items-center justify-between gap-2 px-4 py-3 min-h-[48px] bg-[#FFD026] text-[#111111] border-[2.5px] border-[#111111] rounded-xl font-mono-code text-xs sm:text-sm font-bold"
                >
                  <span className="truncate">{profile.contact.email}</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFFFF] border border-[#111111] rounded font-pixel text-[10px] shrink-0">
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

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={profile.contact.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between px-3.5 py-2.5 min-h-[44px] bg-[#1FD655] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>WhatsApp</span>
                    <span className="font-pixel text-[9px]">CHAT</span>
                  </a>

                  <a
                    href={profile.contact.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between px-3.5 py-2.5 min-h-[44px] bg-[#19B5FE] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>LinkedIn</span>
                    <span className="font-pixel text-[9px]">LINK</span>
                  </a>

                  <a
                    href={profile.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between px-3.5 py-2.5 min-h-[44px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>GitHub</span>
                    <span className="font-pixel text-[9px]">CODE</span>
                  </a>

                  <a
                    href={`mailto:${profile.contact.email}`}
                    onClick={() => soundEngine.playUiTick()}
                    className="brutalist-btn flex items-center justify-between px-3.5 py-2.5 min-h-[44px] bg-[#FF85B3] text-[#111111] border-2 border-[#111111] rounded-xl font-heading text-xs font-extrabold"
                  >
                    <span>Direct Email</span>
                    <span className="font-pixel text-[9px]">MAIL</span>
                  </a>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (7 cols): Interactive Message Form */}
            <div className="lg:col-span-7 bg-[#FFFFFF] border-[3px] border-[#111111] rounded-xl p-5 sm:p-7 shadow-[4px_4px_0px_#111111] sm:shadow-[6px_6px_0px_#111111]">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-pixel text-xs font-bold uppercase text-[#111111] mb-1.5"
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
                      className="block font-pixel text-xs font-bold uppercase text-[#111111] mb-1.5"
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
                    className="block font-pixel text-xs font-bold uppercase text-[#111111] mb-1.5"
                  >
                    Web Project Type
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
                    className="block font-pixel text-xs font-bold uppercase text-[#111111] mb-1.5"
                  >
                    Project Brief / Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Drop your project scope, timeline, or question here..."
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] bg-[#FFFFFF] text-[#111111] border-2 border-[#111111] rounded font-pixel text-[10px] uppercase"
                        >
                          <span>Launch Email Client</span>
                        </a>
                      )}
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="brutalist-btn inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#FFD026] text-[#111111] border-[3px] border-[#111111] rounded-xl font-pixel text-xs sm:text-sm font-bold uppercase"
                  >
                    <IconSend className="w-4 h-4" />
                    <span>
                      {status === 'loading'
                        ? 'TRANSMITTING...'
                        : 'SEND TRANSMISSION'}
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

        {/* Bottom Reboot Bar & System Rationale Trigger */}
        <div className="bg-[#1B2028] text-[#FFFFFF] border-[3px] border-[#111111] rounded-2xl p-4 sm:p-6 shadow-[5px_5px_0px_#111111] sm:shadow-[8px_8px_0px_#111111] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-pixel text-xs text-[#FFD026]">
              SYAFIQ FATHINAS SYADDID // BOGOR, INDONESIA
            </div>
            <p className="font-mono-code text-xs text-[#E2E6EE]">
              Full-Stack Web Developer Intern Candidate | IPB University D4 Software Engineering
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiTick();
                onOpenSpecsModal?.();
              }}
              className="brutalist-btn inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#E2E6EE] text-[#111111] border-2 border-[#111111] rounded-xl font-pixel text-xs font-bold uppercase"
            >
              <IconModules className="w-4 h-4" />
              <span>DESIGN RATIONALE (R-31)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playPortalDive();
                onRebootToTop?.();
              }}
              className="brutalist-btn inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#FF4D38] text-[#FFFFFF] border-2 border-[#111111] rounded-xl font-pixel text-xs font-bold uppercase"
            >
              <IconReboot className="w-4 h-4" />
              <span>REBOOT SYSTEM (BACK TO TOP)</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
