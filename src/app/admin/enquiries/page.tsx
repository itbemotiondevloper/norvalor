"use client";

import { useEffect, useState } from "react";
import { Trash2, Search, Mail, Building2, Clock } from "lucide-react";
import {
  deleteEnquiry,
  getEnquiries,
  updateEnquiry,
  type Enquiry,
  type EnquiryStatus,
} from "@/lib/enquiries";
import { isFirebaseConfigured } from "@/lib/firebase";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: { value: EnquiryStatus; label: string; color: string }[] = [
  { value: "new", label: "New", color: "bg-brand-500/15 text-brand-400 border-brand-500/30" },
  { value: "in_review", label: "In Review", color: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
  { value: "contacted", label: "Contacted", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  { value: "archived", label: "Archived", color: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30" },
];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const list = await getEnquiries();
      setEnquiries(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    await updateEnquiry(id, { status });
  };

  const handleNotesBlur = async (id: string, notes: string) => {
    await updateEnquiry(id, { notes });
  };

  const handleDelete = async (id: string) => {
    setEnquiries((prev) => prev.filter((e) => e.id !== id));
    await deleteEnquiry(id);
  };

  const filtered = enquiries.filter((e) => {
    const matchesStatus = filterStatus === "all" || e.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.company.toLowerCase().includes(q) ||
      e.message.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-brand-400">
            CONSULTATION REQUESTS
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Enquiries Management
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Review incoming project briefs, update status, and keep internal notes.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <span>Total: {enquiries.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="size-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, company..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#090e17] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["all", ...STATUS_OPTIONS.map((s) => s.value)].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-colors",
                filterStatus === st
                  ? "bg-brand-500 text-black font-semibold"
                  : "bg-[#090e17] text-zinc-400 border border-white/10 hover:text-white"
              )}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {!isFirebaseConfigured ? (
        <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10 text-sm text-zinc-400">
          Connect Firebase in <code className="font-mono text-brand-400">.env.local</code> to store and manage enquiries.
        </div>
      ) : loading ? (
        <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10 text-sm text-zinc-400 font-mono">
          Loading enquiries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#090e17] border border-white/10 text-center text-sm text-zinc-400">
          No enquiries match your current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const badge =
              STATUS_OPTIONS.find((s) => s.value === item.status) ?? STATUS_OPTIONS[0];
            return (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-[#090e17] border border-white/10 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg font-bold text-white">
                        {item.name}
                      </h3>
                      <span
                        className={cn(
                          "text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full border",
                          badge.color
                        )}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-zinc-400 font-mono">
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-brand-400"
                      >
                        <Mail className="size-3.5" />
                        <span>{item.email}</span>
                      </a>
                      {item.company && (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="size-3.5" />
                          <span>{item.company}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value as EnquiryStatus)
                      }
                      className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-[#090e17]">
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete enquiry"
                      className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-zinc-300 bg-black/30 border border-white/[0.06] rounded-xl p-4 whitespace-pre-wrap">
                  {item.message || "No scope notes provided."}
                </p>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
                    Internal Notes
                  </label>
                  <input
                    type="text"
                    defaultValue={item.notes || ""}
                    onBlur={(e) => handleNotesBlur(item.id, e.target.value)}
                    placeholder="Add internal follow-up notes (auto-saves on blur)..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
