"use client";

import { useState, useRef, useEffect } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { handleSectionLinkClick } from "@/lib/scroll";

const SERVICES = [
  {
    id: "regulatory-consulting",
    number: "01",
    tag: "REGULATORY · CONSULTING",
    title: "Regulatory Consulting",
    points: [
      "Internal audit conduct and support",
      "Gap assessments",
      "Audit preparation",
      "Remediation planning",
      "Product registration in the US, EU, Australia, and other countries globally",
      "Facility registration",
      "Act as PRRC — Person Responsible for Regulatory Compliance",
    ],
    scope: "Global QA/RA Advisory",
  },
  {
    id: "regulatory-engineering",
    number: "02",
    tag: "REGULATORY · ENGINEERING",
    title: "Regulatory Engineering",
    points: [
      "FDA, ISO, and EU MDR pathway planning",
      "Technical documentation build and upkeep",
      "Class I / Ir foundation with a Class II roadmap",
      "EUDAMED, GUDID, GS1, and other database management",
      "2D Data Matrix marking and validation",
      "Maintain GSPR — General Safety and Performance Requirements",
      "Ensure new and modified products meet applicable standards",
    ],
    scope: "Technical Files & UDI",
  },
  {
    id: "quality-consulting",
    number: "03",
    tag: "QUALITY · CONSULTING",
    title: "Quality Consulting",
    points: [
      "QMS build and implement",
      "Act as Management Representative of the company",
      "Risk assessment and implementation",
      "Conduct audits at supplier site",
    ],
    scope: "QMS & Supplier Audits",
  },
  {
    id: "quality-engineering",
    number: "04",
    tag: "QUALITY · ENGINEERING",
    title: "Quality Engineering",
    points: [
      "QMS maintenance and improvement",
      "CAPA, complaint handling, and nonconformance support",
      "Supplier and manufacturing quality",
      "Quality planning and documentation",
      "Early quality input into the design phase",
      "Process validations",
    ],
    scope: "IQ / OQ / PQ & CAPA",
  },
];

export default function CapabilitiesPinned() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [maxScrollX, setMaxScrollX] = useState(800);

  // Bind scroll progress across container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Dynamically calculate horizontal distance to scroll
  useEffect(() => {
    const calculateDistance = () => {
      if (trackRef.current) {
        const trackWidth = trackRef.current.scrollWidth;
        const viewportWidth = window.innerWidth;
        const distance = Math.max(0, trackWidth - viewportWidth + 60);
        setMaxScrollX(distance);
      }
    };

    calculateDistance();
    window.addEventListener("resize", calculateDistance);
    return () => window.removeEventListener("resize", calculateDistance);
  }, []);

  // Smooth horizontal translation driven by vertical scroll
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxScrollX]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    let nextIdx = 0;
    if (latest >= 0.72) {
      nextIdx = 3;
    } else if (latest >= 0.45) {
      nextIdx = 2;
    } else if (latest >= 0.18) {
      nextIdx = 1;
    } else {
      nextIdx = 0;
    }
    setActiveIdx(nextIdx);
  });

  return (
    <section
      id="services"
      ref={containerRef}
      className="relative h-[220vh] bg-[#F5F7FA] dark:bg-[#06090e] transition-colors duration-300"
    >
      {/* Sticky Viewport Container */}
      <div className="sticky top-0 h-screen w-full flex flex-col justify-between pt-20 sm:pt-24 pb-6 sm:pb-8 overflow-hidden border-b border-neutral-200 dark:border-white/[0.08]">
        {/* Top Header Row */}
        <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-12 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3 sm:mb-4">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
              What we do.
            </h2>
            <p className="mt-1 text-xs sm:text-sm md:text-base text-neutral-700 dark:text-zinc-400 font-normal">
              One team for regulatory consulting, regulatory engineering, quality consulting, and quality engineering.
            </p>
          </div>

          {/* Right Text & Counter Indicator */}
          <div className="flex flex-col sm:items-end text-left sm:text-right shrink-0">
            <span className="text-xs sm:text-sm font-normal text-neutral-700 dark:text-zinc-400">
              Scroll to explore. Class I / Ir to higher Class scopes.
            </span>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">
                0{activeIdx + 1} <span className="text-neutral-400 dark:text-zinc-600">/ 04</span>
              </span>
              <div className="w-24 sm:w-32 h-1 bg-neutral-200 dark:bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-brand-500 rounded-full"
                  style={{
                    width: useTransform(scrollYProgress, [0, 1], ["25%", "100%"]),
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Track of 4 Capability Cards */}
        <div className="relative z-10 w-full flex-1 flex items-center overflow-visible my-auto">
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex items-stretch gap-5 sm:gap-6 pl-6 sm:pl-10 lg:pl-[calc(max(1.5rem,(100vw-80rem)/2+3rem))] pr-12 will-change-transform"
          >
            {SERVICES.map((service, idx) => (
              <div
                key={service.id}
                className={cn(
                  "group relative w-[320px] sm:w-[370px] lg:w-[400px] shrink-0 rounded-2xl sm:rounded-3xl p-5 sm:p-6 transition-all duration-300 flex flex-col justify-between min-h-[415px] sm:min-h-[445px] shadow-sm hover:shadow-xl dark:shadow-none overflow-hidden",
                  "bg-white dark:bg-[#090e17] border",
                  activeIdx === idx
                    ? "border-brand-500/60 dark:border-brand-500/50"
                    : "border-neutral-200 dark:border-white/10 hover:border-neutral-300 dark:hover:border-white/20"
                )}
              >
                <div>
                  {/* Top: Numeral & Category Tag */}
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-white/[0.06]">
                    <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-brand-500 dark:text-brand-400 select-none leading-none">
                      {service.number}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono tracking-wider text-neutral-600 dark:text-zinc-400 uppercase font-medium">
                      {service.tag}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h3 className="mt-3.5 font-display text-xl sm:text-[22px] font-bold text-neutral-900 dark:text-white tracking-tight leading-snug">
                    {service.title}
                  </h3>

                  {/* Bullet Points */}
                  <ul className="mt-3 space-y-2">
                    {service.points.map((point, pIdx) => (
                      <li
                        key={pIdx}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-neutral-800 dark:text-zinc-300 leading-snug font-normal"
                      >
                        <span className="mt-1.5 size-1.5 rounded-full bg-brand-500 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Footer */}
                <a
                  href="#contact"
                  onClick={(e) => handleSectionLinkClick(e, "contact")}
                  className="mt-4 pt-3 border-t border-neutral-100 dark:border-white/[0.06] flex items-center justify-between group/link"
                >
                  <span className="text-[10px] sm:text-[11px] font-mono text-neutral-500 dark:text-zinc-500 uppercase tracking-wider group-hover/link:text-brand-500 transition-colors">
                    {service.scope}
                  </span>
                  <ArrowUpRight className="size-3.5 text-neutral-400 dark:text-zinc-500 group-hover:text-brand-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </a>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom Footnote Bar */}
        <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-12 w-full pt-3 flex items-center justify-between text-[11px] font-mono text-neutral-600 dark:text-zinc-500 border-t border-neutral-200/60 dark:border-white/[0.06]">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-brand-500" />
            <span>Class I &amp; Ir Specialized &middot; Built to Scale into Higher Classes</span>
          </div>

          <div className="hidden sm:flex items-center gap-4">
            <span>FDA QMSR 21 CFR</span>
            <span>&middot;</span>
            <span>EU MDR 2017/745</span>
            <span>&middot;</span>
            <span>ISO 13485</span>
          </div>
        </div>
      </div>
    </section>
  );
}
