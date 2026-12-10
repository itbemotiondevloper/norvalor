"use client";

import { useEffect, useState } from "react";
import { Save, RotateCcw, CheckCircle2 } from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  getSiteContent,
  saveSiteContent,
  type SiteContent,
} from "@/lib/siteContent";
import { isFirebaseConfigured } from "@/lib/firebase";
import { cn } from "@/lib/utils";

const SECTIONS: { id: keyof SiteContent; label: string }[] = [
  { id: "hero", label: "Hero" },
  { id: "ticker", label: "Ticker" },
  { id: "milestone", label: "2027 Milestone" },
  { id: "capabilities", label: "What We Do" },
  { id: "audience", label: "Who We Serve" },
  { id: "process", label: "Process" },
  { id: "pricing", label: "Pricing" },
  { id: "readiness", label: "Readiness Check" },
  { id: "whyNorvalor", label: "Why NORVALOR" },
  { id: "footer", label: "Footer & Contact" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms of Service" },
];

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
}) {
  return (
    <div>
      <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500 resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
        />
      )}
    </div>
  );
}

export default function AdminContentPage() {
  const [data, setData] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [activeTab, setActiveTab] = useState<keyof SiteContent>("hero");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    getSiteContent().then(setData);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveSiteContent(data);
      setStatusMsg("Saved website content to Firestore.");
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setData(DEFAULT_SITE_CONTENT);
    setStatusMsg("Loaded current default website content into editor (click Save to persist).");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-brand-400">
            CMS EDITOR
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Website Content
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Edit copy across every section of Norvalor. Changes sync to Firestore.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-mono text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !isFirebaseConfigured}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-50 transition-all"
          >
            <Save className="size-3.5" />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 pb-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveTab(s.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors",
              activeTab === s.id
                ? "bg-brand-500 text-black font-semibold"
                : "bg-[#090e17] text-zinc-400 border border-white/10 hover:text-white"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Section Form */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#090e17] border border-white/10 space-y-5">
        {activeTab === "hero" && (
          <>
            <Field
              label="Headline Main"
              value={data.hero.headlineMain}
              onChange={(v) => setData({ ...data, hero: { ...data.hero, headlineMain: v } })}
            />
            <Field
              label="Headline Accent (Orange)"
              value={data.hero.headlineAccent}
              onChange={(v) => setData({ ...data, hero: { ...data.hero, headlineAccent: v } })}
            />
            <Field
              label="Subtitle"
              multiline
              value={data.hero.subtitle}
              onChange={(v) => setData({ ...data, hero: { ...data.hero, subtitle: v } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Primary CTA"
                value={data.hero.primaryCta}
                onChange={(v) => setData({ ...data, hero: { ...data.hero, primaryCta: v } })}
              />
              <Field
                label="Secondary CTA"
                value={data.hero.secondaryCta}
                onChange={(v) => setData({ ...data, hero: { ...data.hero, secondaryCta: v } })}
              />
            </div>
            <Field
              label="Trust Badges (comma-separated)"
              value={data.hero.badges.join(", ")}
              onChange={(v) =>
                setData({
                  ...data,
                  hero: {
                    ...data.hero,
                    badges: v.split(",").map((s) => s.trim()).filter(Boolean),
                  },
                })
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Bottom Tagline"
                value={data.hero.tagline}
                onChange={(v) => setData({ ...data, hero: { ...data.hero, tagline: v } })}
              />
              <Field
                label="Bottom Tagline Right"
                value={data.hero.taglineRight}
                onChange={(v) => setData({ ...data, hero: { ...data.hero, taglineRight: v } })}
              />
            </div>
          </>
        )}

        {activeTab === "ticker" && (
          <Field
            label="Marquee Items (one per line)"
            multiline
            value={data.ticker.items.join("\n")}
            onChange={(v) =>
              setData({
                ...data,
                ticker: { items: v.split("\n").map((s) => s.trim()).filter(Boolean) },
              })
            }
          />
        )}

        {activeTab === "milestone" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field
                label="Badge"
                value={data.milestone.badge}
                onChange={(v) => setData({ ...data, milestone: { ...data.milestone, badge: v } })}
              />
              <Field
                label="Date Main"
                value={data.milestone.dateMain}
                onChange={(v) => setData({ ...data, milestone: { ...data.milestone, dateMain: v } })}
              />
              <Field
                label="Date Year"
                value={data.milestone.dateYear}
                onChange={(v) => setData({ ...data, milestone: { ...data.milestone, dateYear: v } })}
              />
            </div>
            <Field
              label="Date Sublabel"
              value={data.milestone.dateSub}
              onChange={(v) => setData({ ...data, milestone: { ...data.milestone, dateSub: v } })}
            />
            <Field
              label="Headline"
              multiline
              value={data.milestone.headline}
              onChange={(v) => setData({ ...data, milestone: { ...data.milestone, headline: v } })}
            />
            <Field
              label="Body"
              multiline
              value={data.milestone.body}
              onChange={(v) => setData({ ...data, milestone: { ...data.milestone, body: v } })}
            />
            <Field
              label="CTA Text"
              value={data.milestone.cta}
              onChange={(v) => setData({ ...data, milestone: { ...data.milestone, cta: v } })}
            />
          </>
        )}

        {activeTab === "capabilities" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Section Title"
                value={data.capabilities.title}
                onChange={(v) =>
                  setData({ ...data, capabilities: { ...data.capabilities, title: v } })
                }
              />
              <Field
                label="Scroll Hint"
                value={data.capabilities.scrollHint}
                onChange={(v) =>
                  setData({ ...data, capabilities: { ...data.capabilities, scrollHint: v } })
                }
              />
            </div>
            <Field
              label="Subtitle"
              value={data.capabilities.subtitle}
              onChange={(v) =>
                setData({ ...data, capabilities: { ...data.capabilities, subtitle: v } })
              }
            />
            {data.capabilities.items.map((item, idx) => (
              <div key={item.id} className="p-4 rounded-xl bg-black/30 border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-brand-400">
                    Card {idx + 1}
                  </span>
                  {data.capabilities.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const items = data.capabilities.items.filter((_, i) => i !== idx);
                        setData({ ...data, capabilities: { ...data.capabilities, items } });
                      }}
                      className="text-[11px] font-mono text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="text-xs font-mono text-brand-400">CARD {item.number}</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field
                    label="Title"
                    value={item.title}
                    onChange={(v) => {
                      const items = [...data.capabilities.items];
                      items[idx] = { ...item, title: v };
                      setData({ ...data, capabilities: { ...data.capabilities, items } });
                    }}
                  />
                  <Field
                    label="Tag"
                    value={item.tag}
                    onChange={(v) => {
                      const items = [...data.capabilities.items];
                      items[idx] = { ...item, tag: v };
                      setData({ ...data, capabilities: { ...data.capabilities, items } });
                    }}
                  />
                  <Field
                    label="Scope Footer"
                    value={item.scope}
                    onChange={(v) => {
                      const items = [...data.capabilities.items];
                      items[idx] = { ...item, scope: v };
                      setData({ ...data, capabilities: { ...data.capabilities, items } });
                    }}
                  />
                </div>
                <Field
                  label="Points (one per line)"
                  multiline
                  value={item.points.join("\n")}
                  onChange={(v) => {
                    const items = [...data.capabilities.items];
                    items[idx] = {
                      ...item,
                      points: v.split("\n").map((s) => s.trim()).filter(Boolean),
                    };
                    setData({ ...data, capabilities: { ...data.capabilities, items } });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const nextNum = String(data.capabilities.items.length + 1).padStart(2, "0");
                setData({
                  ...data,
                  capabilities: {
                    ...data.capabilities,
                    items: [
                      ...data.capabilities.items,
                      {
                        id: `cap-${Date.now()}`,
                        number: nextNum,
                        tag: "NEW CAPABILITY",
                        title: "New Capability",
                        points: ["Key deliverable 1", "Key deliverable 2"],
                        scope: "Fixed-fee scope",
                      },
                    ],
                  },
                });
              }}
              className="px-4 py-2 rounded-xl border border-dashed border-white/20 text-xs font-mono text-zinc-300 hover:border-brand-500/50 hover:text-brand-400 transition-colors"
            >
              + Add Capability Card
            </button>
          </>
        )}

        {activeTab === "audience" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Section Title"
                value={data.audience.title}
                onChange={(v) => setData({ ...data, audience: { ...data.audience, title: v } })}
              />
              <Field
                label="CTA Button"
                value={data.audience.cta}
                onChange={(v) => setData({ ...data, audience: { ...data.audience, cta: v } })}
              />
            </div>
            <Field
              label="Left Heading"
              value={data.audience.heading}
              onChange={(v) => setData({ ...data, audience: { ...data.audience, heading: v } })}
            />
            <Field
              label="Left Subheading"
              value={data.audience.subheading}
              onChange={(v) => setData({ ...data, audience: { ...data.audience, subheading: v } })}
            />
            <Field
              label="Left Body"
              multiline
              value={data.audience.body}
              onChange={(v) => setData({ ...data, audience: { ...data.audience, body: v } })}
            />
            {data.audience.cards.map((card, idx) => (
              <div key={card.id} className="p-4 rounded-xl bg-black/30 border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-brand-400">
                    Card {idx + 1}
                  </span>
                  {data.audience.cards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const cards = data.audience.cards.filter((_, i) => i !== idx);
                        setData({ ...data, audience: { ...data.audience, cards } });
                      }}
                      className="text-[11px] font-mono text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <Field
                  label={`Card ${idx + 1} Title`}
                  value={card.title}
                  onChange={(v) => {
                    const cards = [...data.audience.cards];
                    cards[idx] = { ...card, title: v };
                    setData({ ...data, audience: { ...data.audience, cards } });
                  }}
                />
                <Field
                  label={`Card ${idx + 1} Description`}
                  multiline
                  value={card.desc}
                  onChange={(v) => {
                    const cards = [...data.audience.cards];
                    cards[idx] = { ...card, desc: v };
                    setData({ ...data, audience: { ...data.audience, cards } });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setData({
                  ...data,
                  audience: {
                    ...data.audience,
                    cards: [
                      ...data.audience.cards,
                      {
                        id: `aud-${Date.now()}`,
                        title: "New Audience",
                        desc: "Describe who you serve and how Norvalor supports them.",
                      },
                    ],
                  },
                });
              }}
              className="px-4 py-2 rounded-xl border border-dashed border-white/20 text-xs font-mono text-zinc-300 hover:border-brand-500/50 hover:text-brand-400 transition-colors"
            >
              + Add Audience Card
            </button>
          </>
        )}

        {activeTab === "process" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Section Title"
                value={data.process.title}
                onChange={(v) => setData({ ...data, process: { ...data.process, title: v } })}
              />
              <Field
                label="Subtitle"
                value={data.process.subtitle}
                onChange={(v) => setData({ ...data, process: { ...data.process, subtitle: v } })}
              />
            </div>
            {data.process.steps.map((step, idx) => (
              <div key={step.num} className="p-4 rounded-xl bg-black/30 border border-white/[0.06] space-y-3">
                <div className="text-xs font-mono text-brand-400">PHASE {step.num}</div>
                <Field
                  label="Title"
                  value={step.title}
                  onChange={(v) => {
                    const steps = [...data.process.steps];
                    steps[idx] = { ...step, title: v };
                    setData({ ...data, process: { ...data.process, steps } });
                  }}
                />
                <Field
                  label="Description"
                  multiline
                  value={step.desc}
                  onChange={(v) => {
                    const steps = [...data.process.steps];
                    steps[idx] = { ...step, desc: v };
                    setData({ ...data, process: { ...data.process, steps } });
                  }}
                />
              </div>
            ))}
          </>
        )}

        {activeTab === "pricing" && (
          <>
            <Field
              label="Section Title"
              value={data.pricing.title}
              onChange={(v) => setData({ ...data, pricing: { ...data.pricing, title: v } })}
            />
            <Field
              label="Subtitle"
              value={data.pricing.subtitle}
              onChange={(v) => setData({ ...data, pricing: { ...data.pricing, subtitle: v } })}
            />
            {data.pricing.tiers.map((tier, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-black/30 border border-white/[0.06] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    label="Tier Name"
                    value={tier.name}
                    onChange={(v) => {
                      const tiers = [...data.pricing.tiers];
                      tiers[idx] = { ...tier, name: v };
                      setData({ ...data, pricing: { ...data.pricing, tiers } });
                    }}
                  />
                  <Field
                    label="Type Badge"
                    value={tier.type}
                    onChange={(v) => {
                      const tiers = [...data.pricing.tiers];
                      tiers[idx] = { ...tier, type: v };
                      setData({ ...data, pricing: { ...data.pricing, tiers } });
                    }}
                  />
                </div>
                <Field
                  label="Description"
                  multiline
                  value={tier.desc}
                  onChange={(v) => {
                    const tiers = [...data.pricing.tiers];
                    tiers[idx] = { ...tier, desc: v };
                    setData({ ...data, pricing: { ...data.pricing, tiers } });
                  }}
                />
              </div>
            ))}
          </>
        )}

        {activeTab === "readiness" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Title Prefix"
                value={data.readiness.titlePrefix}
                onChange={(v) =>
                  setData({ ...data, readiness: { ...data.readiness, titlePrefix: v } })
                }
              />
              <Field
                label="Title Accent (Orange)"
                value={data.readiness.titleAccent}
                onChange={(v) =>
                  setData({ ...data, readiness: { ...data.readiness, titleAccent: v } })
                }
              />
            </div>
            <Field
              label="Subtitle"
              value={data.readiness.subtitle}
              onChange={(v) =>
                setData({ ...data, readiness: { ...data.readiness, subtitle: v } })
              }
            />
            {data.readiness.questions.map((q, idx) => (
              <Field
                key={q.id}
                label={`Checklist Option ${idx + 1}`}
                value={q.text}
                onChange={(v) => {
                  const questions = [...data.readiness.questions];
                  questions[idx] = { ...q, text: v };
                  setData({ ...data, readiness: { ...data.readiness, questions } });
                }}
              />
            ))}
          </>
        )}

        {activeTab === "whyNorvalor" && (
          <>
            <Field
              label="Section Title"
              value={data.whyNorvalor.title}
              onChange={(v) =>
                setData({ ...data, whyNorvalor: { ...data.whyNorvalor, title: v } })
              }
            />
            <Field
              label="Subtitle"
              multiline
              value={data.whyNorvalor.subtitle}
              onChange={(v) =>
                setData({ ...data, whyNorvalor: { ...data.whyNorvalor, subtitle: v } })
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field
                label="Experience Label"
                value={data.whyNorvalor.experienceLabel}
                onChange={(v) =>
                  setData({
                    ...data,
                    whyNorvalor: { ...data.whyNorvalor, experienceLabel: v },
                  })
                }
              />
              <Field
                label="Credentials Label"
                value={data.whyNorvalor.credentialsLabel}
                onChange={(v) =>
                  setData({
                    ...data,
                    whyNorvalor: { ...data.whyNorvalor, credentialsLabel: v },
                  })
                }
              />
              <Field
                label="Lead Label"
                value={data.whyNorvalor.leadLabel}
                onChange={(v) =>
                  setData({
                    ...data,
                    whyNorvalor: { ...data.whyNorvalor, leadLabel: v },
                  })
                }
              />
            </div>
            {data.whyNorvalor.benefits.map((b, idx) => (
              <div key={b.num} className="p-4 rounded-xl bg-black/30 border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between justify-between gap-2">
                  <div className="text-xs font-mono text-brand-400">BENEFIT {b.num}</div>
                  {data.whyNorvalor.benefits.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const benefits = data.whyNorvalor.benefits.filter((_, i) => i !== idx);
                        setData({ ...data, whyNorvalor: { ...data.whyNorvalor, benefits } });
                      }}
                      className="text-[11px] font-mono text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    label="Title"
                    value={b.title}
                    onChange={(v) => {
                      const benefits = [...data.whyNorvalor.benefits];
                      benefits[idx] = { ...b, title: v };
                      setData({ ...data, whyNorvalor: { ...data.whyNorvalor, benefits } });
                    }}
                  />
                  <Field
                    label="Tag"
                    value={b.tag}
                    onChange={(v) => {
                      const benefits = [...data.whyNorvalor.benefits];
                      benefits[idx] = { ...b, tag: v };
                      setData({ ...data, whyNorvalor: { ...data.whyNorvalor, benefits } });
                    }}
                  />
                </div>
                <Field
                  label="Description"
                  multiline
                  value={b.subtitle}
                  onChange={(v) => {
                    const benefits = [...data.whyNorvalor.benefits];
                    benefits[idx] = { ...b, subtitle: v };
                    setData({ ...data, whyNorvalor: { ...data.whyNorvalor, benefits } });
                  }}
                />
                <Field
                  label="Keywords (comma-separated)"
                  value={b.points.join(", ")}
                  onChange={(v) => {
                    const benefits = [...data.whyNorvalor.benefits];
                    benefits[idx] = {
                      ...b,
                      points: v.split(",").map((s) => s.trim()).filter(Boolean),
                    };
                    setData({ ...data, whyNorvalor: { ...data.whyNorvalor, benefits } });
                  }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const nextNum = String(data.whyNorvalor.benefits.length + 1).padStart(2, "0");
                setData({
                  ...data,
                  whyNorvalor: {
                    ...data.whyNorvalor,
                    benefits: [
                      ...data.whyNorvalor.benefits,
                      {
                        num: nextNum,
                        tag: "KEY ADVANTAGE",
                        title: "New Benefit",
                        subtitle: "Describe this Norvalor advantage.",
                        points: ["Key point 1", "Key point 2"],
                      },
                    ],
                  },
                });
              }}
              className="px-4 py-2 rounded-xl border border-dashed border-white/20 text-xs font-mono text-zinc-300 hover:border-brand-500/50 hover:text-brand-400 transition-colors"
            >
              + Add Benefit Card
            </button>
          </>
        )}

        {activeTab === "footer" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Badge"
                value={data.footer.badge}
                onChange={(v) => setData({ ...data, footer: { ...data.footer, badge: v } })}
              />
              <Field
                label="Heading"
                value={data.footer.heading}
                onChange={(v) => setData({ ...data, footer: { ...data.footer, heading: v } })}
              />
            </div>
            <Field
              label="Subtitle"
              multiline
              value={data.footer.subtitle}
              onChange={(v) => setData({ ...data, footer: { ...data.footer, subtitle: v } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="LinkedIn URL"
                value={data.footer.linkedinUrl}
                onChange={(v) => setData({ ...data, footer: { ...data.footer, linkedinUrl: v } })}
              />
              <Field
                label="Contact Email"
                value={data.footer.email}
                onChange={(v) => setData({ ...data, footer: { ...data.footer, email: v } })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Form Title"
                value={data.footer.formTitle}
                onChange={(v) => setData({ ...data, footer: { ...data.footer, formTitle: v } })}
              />
              <Field
                label="Form Subtitle"
                value={data.footer.formSubtitle}
                onChange={(v) => setData({ ...data, footer: { ...data.footer, formSubtitle: v } })}
              />
            </div>
            <Field
              label="Copyright Text"
              value={data.footer.copyrightText}
              onChange={(v) => setData({ ...data, footer: { ...data.footer, copyrightText: v } })}
            />
          </>
        )}

        {(activeTab === "privacy" || activeTab === "terms") && (() => {
          const key = activeTab;
          const legal = data[key];
          return (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Badge"
                  value={legal.badge}
                  onChange={(v) => setData({ ...data, [key]: { ...legal, badge: v } })}
                />
                <Field
                  label="Page Title"
                  value={legal.title}
                  onChange={(v) => setData({ ...data, [key]: { ...legal, title: v } })}
                />
              </div>
              <Field
                label="Last Updated Line"
                value={legal.lastUpdated}
                onChange={(v) => setData({ ...data, [key]: { ...legal, lastUpdated: v } })}
              />

              <div className="space-y-4 pt-2">
                {legal.sections.map((sec, i) => (
                  <div key={i} className="p-4 rounded-xl bg-black/30 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-brand-400">
                        Section {i + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const sections = legal.sections.filter((_, idx) => idx !== i);
                          setData({ ...data, [key]: { ...legal, sections } });
                        }}
                        className="text-[11px] font-mono text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    </div>
                    <Field
                      label="Section Heading"
                      value={sec.heading}
                      onChange={(v) => {
                        const sections = [...legal.sections];
                        sections[i] = { ...sections[i], heading: v };
                        setData({ ...data, [key]: { ...legal, sections } });
                      }}
                    />
                    <Field
                      label="Section Body"
                      multiline
                      value={sec.body}
                      onChange={(v) => {
                        const sections = [...legal.sections];
                        sections[i] = { ...sections[i], body: v };
                        setData({ ...data, [key]: { ...legal, sections } });
                      }}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    const sections = [
                      ...legal.sections,
                      { heading: `${legal.sections.length + 1}. New Section`, body: "" },
                    ];
                    setData({ ...data, [key]: { ...legal, sections } });
                  }}
                  className="px-4 py-2 rounded-xl border border-dashed border-white/20 text-xs font-mono text-zinc-300 hover:border-brand-500/50 hover:text-brand-400 transition-colors"
                >
                  + Add Section
                </button>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}
