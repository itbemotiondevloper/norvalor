"use client";

import { ArrowUpRight, Wrench, Flag, Box } from "lucide-react";
import { motion } from "framer-motion";
import { handleSectionLinkClick } from "@/lib/scroll";

const AUDIENCES = [
  {
    id: "legal-manufacturers",
    icon: Wrench,
    title: "Surgical instrument legal manufacturers",
    desc: "Quality, regulatory, operations and engineering support for Class I, Class Ir and higher products",
  },
  {
    id: "startups-smb",
    icon: Flag,
    title: "Medical device startups and Small Business",
    desc: "A structured path to establish your quality and regulatory foundations without unnecessary complexity.",
  },
  {
    id: "oems-contract",
    icon: Box,
    title: "OEMs and contract manufacturers",
    desc: "Project-based or ongoing support for process, supplier, documentation, and the strict requirements of large medtech customers.",
  },
];

export default function AudienceSection() {
  return (
    <section
      id="who"
      className="relative pt-12 pb-16 md:pt-16 md:pb-24 bg-[#F5F7FA] dark:bg-[#070b12] border-b border-neutral-200 dark:border-white/[0.08] transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT COLUMN: Title & Positioning */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-widest">
                WHO WE SERVE
              </span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl md:text-[52px] font-bold tracking-tight text-neutral-900 dark:text-white leading-[1.1]">
              Who We Serve.
            </h2>

            <p className="mt-5 font-display text-xl sm:text-2xl font-semibold text-neutral-800 dark:text-zinc-100 leading-snug">
              Built for teams that need expert help, fast
            </p>

            <p className="mt-3 text-base sm:text-lg text-neutral-700 dark:text-zinc-300 font-normal leading-relaxed max-w-md">
              From your first product to an established production line, we meet you where you are.
            </p>

            <div className="mt-7">
              <a
                href="#contact"
                onClick={(e) => handleSectionLinkClick(e, "contact")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-black bg-brand-500 hover:bg-brand-400 transition-all duration-300 shadow-sm hover:scale-[1.02]"
              >
                <span>Talk to our team</span>
                <ArrowUpRight className="size-4" />
              </a>
            </div>
          </div>

          {/* RIGHT COLUMN: 3 Clean Horizontal Audience Cards */}
          <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-5">
            {AUDIENCES.map((item, idx) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="group rounded-2xl sm:rounded-3xl bg-white dark:bg-[#090e17] border border-neutral-200 dark:border-white/10 hover:border-brand-500/40 p-6 sm:p-7 shadow-sm hover:shadow-md dark:shadow-none transition-all duration-300 flex items-start gap-5 sm:gap-6"
                >
                  {/* Circular Brand Icon */}
                  <div className="size-12 sm:size-14 rounded-full bg-brand-500 flex items-center justify-center text-white shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-300">
                    <Icon className="size-5 sm:size-6 stroke-[2]" />
                  </div>

                  {/* Readable Heading & Description */}
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-neutral-900 dark:text-white tracking-tight leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm sm:text-base text-neutral-700 dark:text-zinc-300 font-normal leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
