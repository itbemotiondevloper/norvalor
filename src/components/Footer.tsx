"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Send, CheckCircle2 } from "lucide-react";
import { submitEnquiry } from "@/lib/enquiries";
import { isFirebaseConfigured } from "@/lib/firebase";
import { useSiteContent } from "@/components/SiteContentProvider";

export default function Footer() {
  const { footer } = useSiteContent();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      if (isFirebaseConfigured) {
        await submitEnquiry(formData);
        setSubmitted(true);
      } else {
        setSubmitted(true);
        const subject = encodeURIComponent(`Consultation Request: ${formData.company || formData.name}`);
        const body = encodeURIComponent(
          `Name: ${formData.name}\nEmail: ${formData.email}\nCompany: ${formData.company}\n\nProject Scope / Notes:\n${formData.message}`
        );
        window.location.href = `mailto:${footer.email}?subject=${subject}&body=${body}`;
      }
    } catch (err) {
      console.error("Failed to submit enquiry:", err);
      setSubmitError("Could not send brief right now. Please email us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="contact"
      className="relative w-full bg-[#050811] dark:bg-[#04060a] text-white border-t border-neutral-200 dark:border-white/[0.08] transition-colors duration-300 overflow-hidden"
    >
      {/* 1. Contact Form Section */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-20 sm:pt-24 pb-16 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start pb-16 border-b border-white/[0.08]">
          {/* Left Column: Heading & Contact Info */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-mono mb-6">
              <span className="size-1.5 rounded-full bg-brand-500 animate-pulse" />
              <span>DIRECT FOUNDER ENGAGEMENT</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
              Book your free consultation.
            </h2>

            <p className="mt-4 text-base sm:text-lg text-zinc-400 max-w-md leading-relaxed font-normal">
              Tell us your device class, target markets and timeline. We will map your exact compliance roadmap.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-black bg-brand-500 hover:bg-brand-400 transition-all duration-300 shadow-sm hover:scale-[1.02]"
              >
                <span>Connect on LinkedIn</span>
                <ArrowUpRight className="size-4" />
              </a>

              <a
                href="mailto:info@norvalor.com"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-sans font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors"
              >
                <span>info@norvalor.com</span>
              </a>
            </div>

            {/* Direct Assurance Badges */}
            <div className="mt-8 pt-6 border-t border-white/[0.06] flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span className="size-1 rounded-full bg-brand-500" />
                <span>Fixed-fee scope</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-1 rounded-full bg-brand-500" />
                <span>Mutual NDA protected</span>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Consultation Inquiry Form */}
          <div className="lg:col-span-6">
            <div className="p-7 sm:p-9 rounded-3xl bg-[#090e17] border border-white/10 shadow-2xl relative">
              <h3 className="font-display text-xl font-semibold text-white mb-1.5">
                Send a Project Brief
              </h3>
              <p className="text-xs text-zinc-400 mb-6 font-normal">
                Direct Principal Consultant
              </p>

              {submitted ? (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <h4 className="font-display text-lg font-semibold text-white">
                    Brief Submitted
                  </h4>
                  <p className="text-xs text-zinc-400 mt-2 max-w-xs">
                    Opening your email client to send your brief directly to our engineering team.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-xs sm:text-sm placeholder:text-zinc-600 focus:outline-none focus:border-brand-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="johndoe@yourcompany.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-xs sm:text-sm placeholder:text-zinc-600 focus:outline-none focus:border-brand-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g. Your Company Corporation"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-xs sm:text-sm placeholder:text-zinc-600 focus:outline-none focus:border-brand-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                      Scope / Notes
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your device, QMS requirements, MDR files, project timelines, etc."
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-white text-xs sm:text-sm placeholder:text-zinc-600 focus:outline-none focus:border-brand-500 transition-colors resize-none"
                    />
                  </div>

                  {submitError && (
                    <p className="text-xs text-red-400 font-mono">{submitError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl text-xs sm:text-sm font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-60 transition-all duration-300 shadow-sm hover:scale-[1.01]"
                  >
                    <span>{submitting ? "Sending..." : "Request Scoped Consultation"}</span>
                    <Send className="size-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Grand Footer Banner (Top Nav, Giant Wireframe NORVALOR & Legal Bottom Bar) */}
      <div className="relative w-full pt-10 sm:pt-14 pb-8 select-none">



        {/* Center: 100% Full-Width Edge-to-Edge Outlined Wireframe NORVALOR */}
        <div className="relative w-full my-6 sm:my-10 lg:my-14 overflow-hidden flex items-center justify-center pointer-events-none">
          {/* Small, subtle, localized amber center light */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[480px] h-[130px] sm:h-[160px] rounded-full pointer-events-none select-none z-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(255, 153, 51, 0.28) 0%, rgba(255, 153, 51, 0.12) 40%, transparent 75%)",
              filter: "blur(35px)",
            }}
          />

          <svg
            viewBox="0 0 1440 220"
            className="w-full h-auto max-h-[220px] sm:max-h-[280px] md:max-h-[340px] lg:max-h-[400px] overflow-visible relative z-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Layer 1: CAD Blueprint Wireframe Shadow Offset */}
            <text
              x="724"
              y="166"
              textAnchor="middle"
              textLength="1380"
              lengthAdjust="spacingAndGlyphs"
              fill="none"
              stroke="#FF9933"
              strokeWidth="1.6"
              strokeOpacity="0.4"
              fontFamily="Montserrat, system-ui, sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="180"
            >
              NORVALOR
            </text>

            {/* Layer 2: Primary Crisp Razor-Sharp Outline */}
            <text
              x="720"
              y="162"
              textAnchor="middle"
              textLength="1380"
              lengthAdjust="spacingAndGlyphs"
              fill="none"
              stroke="#FF9933"
              strokeWidth="3.2"
              strokeOpacity="0.95"
              fontFamily="Montserrat, system-ui, sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="180"
            >
              NORVALOR
            </text>
          </svg>
        </div>

        {/* Bottom Section: Copyright, Legal Links & Back to Top */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div>
            &copy; {new Date().getFullYear()} NORVALOR. All rights reserved.
          </div>

          <div className="flex items-center gap-5 sm:gap-6 text-zinc-400">
            <Link href="/privacy" className="hover:text-brand-500 transition-colors">
              Privacy Policy
            </Link>
            <span>&middot;</span>
            <Link href="/terms" className="hover:text-brand-500 transition-colors">
              Terms of Service
            </Link>
            <span>&middot;</span>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 hover:text-brand-500 transition-colors focus:outline-none"
            >
              <span>BACK TO TOP</span>
              <ArrowUp className="size-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}