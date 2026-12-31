"use client";

import { useMemo, useState } from "react";
import NumberFlow from "@number-flow/react";
import { Eye, EyeOff, Trash2, PhoneCall, Search } from "lucide-react";
import { AdminWishRecord, InvitationStats, RsvpRecord } from "@/types";
import { useLang } from "@/components/ui/LanguageProvider";

interface Props {
  stats: InvitationStats | null;
  rsvps: RsvpRecord[];
  wishes: AdminWishRecord[];
  onDeleteRsvp: (rsvpId: number) => Promise<void>;
  onToggleWish: (wishId: number) => Promise<void>;
  onDeleteWish: (wishId: number) => Promise<void>;
}

export function GuestModerationPanel({
  stats,
  rsvps,
  wishes,
  onDeleteRsvp,
  onToggleWish,
  onDeleteWish,
}: Props) {
  const { t } = useLang();
  const [tab, setTab] = useState<"attending" | "apologized" | "wishes">("attending");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState("");

  const q = search.trim().toLowerCase();

  const filteredRsvps = useMemo(() => {
    return rsvps.filter((r) => {
      const statusMatch = tab === "attending" ? r.status === "Attending" : r.status === "Apologized";
      if (!statusMatch) return false;
      if (!q) return true;
      return (
        r.guestName.toLowerCase().includes(q) ||
        (r.phoneNumber || "").toLowerCase().includes(q) ||
        (r.privateNote || "").toLowerCase().includes(q)
      );
    });
  }, [rsvps, tab, q]);

  const filteredWishes = useMemo(() => {
    if (!q) return wishes;
    return wishes.filter((w) => w.senderName.toLowerCase().includes(q) || w.message.toLowerCase().includes(q));
  }, [wishes, q]);

  const runAction = async (key: string, fn: () => Promise<void>) => {
    setBusyId(key);
    setActionErr("");
    try {
      await fn();
    } catch (e: unknown) {
      setActionErr(e instanceof Error ? e.message : t("تعذر تنفيذ الإجراء.", "Action failed."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="text-xs text-slate-400">{t("إجمالي الأفراد الحاضرين", "Attending Guests")}</div>
            <div className="mt-1 text-3xl font-extrabold text-amber-400"><NumberFlow value={stats.totalAttendingGuests} /></div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="text-xs text-slate-400">{t("الاعتذارات", "Apologies")}</div>
            <div className="mt-1 text-3xl font-extrabold text-red-400"><NumberFlow value={stats.apologizedCount} /></div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="text-xs text-slate-400">{t("التهاني", "Wishes")}</div>
            <div className="mt-1 text-3xl font-extrabold text-emerald-400"><NumberFlow value={stats.totalWishes} /></div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="text-xs text-slate-400">{t("الزيارات الفريدة", "Unique Views")}</div>
            <div className="mt-1 text-3xl font-extrabold text-sky-400"><NumberFlow value={stats.totalViews} /></div>
          </div>
        </div>
      )}

      {actionErr && <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">{actionErr}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[
            { key: "attending", label: t("المؤكدين للحضور", "Attending") },
            { key: "apologized", label: t("المعتذرين", "Apologized") },
            { key: "wishes", label: t("إدارة التهاني", "Moderate Wishes") },
          ].map((tb) => (
            <button
              key={tb.key}
              type="button"
              onClick={() => setTab(tb.key as typeof tab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === tb.key ? "bg-amber-400 text-slate-950" : "bg-slate-900 text-slate-300"}`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-2.5 start-3 h-4 w-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("بحث بالاسم أو الهاتف...", "Search name or phone...")}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 ps-9 pe-3 text-xs outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {tab !== "wishes" ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-950 text-xs text-amber-400">
              <tr>
                <th className="p-4">{t("الاسم", "Name")}</th>
                <th className="p-4">{t("الهاتف", "Phone")}</th>
                <th className="p-4">{t("العدد", "Guests")}</th>
                <th className="p-4">{t("ملاحظة خاصة", "Private Note")}</th>
                <th className="p-4">{t("إجراء", "Action")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRsvps.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-xs text-slate-400">
                    {t("لا توجد بيانات مطابقة حالياً.", "No matching responses yet.")}
                  </td>
                </tr>
              ) : (
                filteredRsvps.map((r) => (
                  <tr key={r.id} className="border-t border-slate-800">
                    <td className="p-4 font-bold">{r.guestName}</td>
                    <td className="p-4" dir="ltr">{r.phoneNumber || "—"}</td>
                    <td className="p-4">{r.guestsCount}</td>
                    <td className="p-4 text-slate-300">{r.privateNote || "—"}</td>
                    <td className="flex items-center gap-2 p-4">
                      {r.phoneNumber && (
                        <a
                          href={`https://wa.me/${r.phoneNumber.replace(/[^\d]/g, "").replace(/^0/, "20")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="WhatsApp"
                          className="text-emerald-400 hover:text-emerald-300"
                        >
                          <PhoneCall className="h-4 w-4" />
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busyId === `rsvp-${r.id}`}
                        onClick={() => runAction(`rsvp-${r.id}`, () => onDeleteRsvp(r.id))}
                        aria-label="Delete RSVP"
                        className="text-red-400 hover:text-red-300 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredWishes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
              {t("لا توجد تهاني حالياً.", "No wishes yet.")}
            </div>
          ) : (
            filteredWishes.map((w) => (
              <div key={w.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div>
                  <div className="flex items-center gap-2 font-bold text-amber-300">
                    <span>{w.senderName}</span>
                    {!w.isVisible && (
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                        {t("مخفية", "Hidden")}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-300">{w.message}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === `toggle-${w.id}`}
                    onClick={() => runAction(`toggle-${w.id}`, () => onToggleWish(w.id))}
                    aria-label="Toggle visibility"
                    className="rounded-lg border border-slate-700 p-2 text-xs disabled:opacity-40"
                  >
                    {w.isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === `delw-${w.id}`}
                    onClick={() => runAction(`delw-${w.id}`, () => onDeleteWish(w.id))}
                    aria-label="Delete wish"
                    className="rounded-lg border border-red-900 p-2 text-red-400 disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
