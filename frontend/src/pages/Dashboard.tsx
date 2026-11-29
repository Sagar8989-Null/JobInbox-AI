import { useEffect, useMemo, useState } from "react";
import { getEmails, API_URL } from "../api";

import type { EmailRecord } from "../type";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
}

function StatCard({ label, value, icon, }: StatCardProps) {
  return (
    <div className="bg-white border border-[#e9edf4] rounded-xl p-4.25 flex items-center gap-3.25">
      <div className="w-8.75 h-8.75 grid place-items-center rounded-[9px] bg-[#f1edff] text-[#7c3aed] font-extrabold">
        {icon}
      </div>

      <div>
        <span className="block text-[#667085] text-[11px] mb-1">
          {label}
        </span>

        <strong className="text-[22px]">
          {value}
        </strong>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const loadEmails = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getEmails();
      setEmails(data.emails || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load emails."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmails();
  }, []);

  const stats = useMemo(() => {
    return {
      total: emails.length,

      applied: emails.filter(
        (x) => x.application_status === "APPLIED"
      ).length,

      interviews: emails.filter(
        (x) => x.application_status === "INTERVIEW"
      ).length,

      selected: emails.filter(
        (x) => x.application_status === "SELECTED"
      ).length,

      review: emails.filter(
        (x) => x.email_type === "OTHER"
      ).length,
    };
  }, [emails]);

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#172033] px-10.5 py-8.5 max-[800px]:px-4.5 max-[800px]:py-6">

      {/* Header */}
      <header className="flex justify-between gap-5 items-start mb-7 max-[600px]:flex-col">
        <div>
          <p className="m-0 mb-1.75 text-[10px] font-extrabold tracking-[1.3px] text-[#7c3aed]">
            PLACEMENT AUTOMATION
          </p>

          <h2 className="m-0 text-[28px] font-bold tracking-[-0.7px]">
            Good evening 👋
          </h2>

          <p className="text-[#667085] mt-1.75 mb-0 text-[13px]">
            Monitor opportunities and application progress from one place.
          </p>
        </div>

        <button onClick={loadEmails} className="border border-[#d8dee9] bg-white rounded-lg px-3.25 py-2.25 text-[#344054] text-xs hover:bg-gray-50">
          ↻ Refresh
        </button>
      </header>

      {error && (
        <div className="bg-[#fff1f3] text-[#b4233f] border border-[#ffd6dc] px-3.25 py-2.5 rounded-[9px] flex justify-between mb-3.75 text-xs">
          <span>{error}</span>

          <button onClick={() => setError("")} className="border-0 bg-transparent text-inherit text-lg" >
            ×
          </button>
        </div>
      )}

      <section className="grid grid-cols-5 gap-3.25 mb-5 max-[1100px]:grid-cols-3 max-[600px]:grid-cols-2">

        <StatCard label="Total Opportunities" value={loading ? "—" : stats.total} icon="◈" />
        <StatCard label="Applied" value={loading ? "—" : stats.applied} icon="✓" />
        <StatCard label="Interviews" value={loading ? "—" : stats.interviews} icon="◎" />
        <StatCard label="Selected" value={loading ? "—" : stats.selected} icon="★" />
        <StatCard label="Needs Review" value={loading ? "—" : stats.review} icon="!" />

      </section>

      <section className="bg-white border border-[#e9edf4] rounded-[14px] overflow-hidden">
        <div className="px-5.5 py-5 border-b border-[#edf0f5]">
          <h3 className="m-0 text-base font-semibold">
            Placement Overview
          </h3>

          <p className="m-0 mt-1 text-[#667085] text-[11px]">
            AI-processed placement activity from your inbox.
          </p>
        </div>

        <div className="p-5.5 grid grid-cols-2 gap-5 max-[700px]:grid-cols-1">

          <div className="border border-[#edf0f5] rounded-[10px] p-5">
            <p className="text-[#98a2b3] text-[10px] uppercase font-bold mb-2">
              Total opportunities
            </p>

            <p className="text-3xl font-bold text-[#344054] m-0">
              {loading ? "—" : stats.total}
            </p>

            <p className="text-[#667085] text-xs mt-2">
              Opportunities detected from placement emails.
            </p>
          </div>

          <div className="border border-[#edf0f5] rounded-[10px] p-5">
            <p className="text-[#98a2b3] text-[10px] uppercase font-bold mb-2">
              Interview rate
            </p>

            <p className="text-3xl font-bold text-[#344054] m-0">
              {stats.applied ? `${Math.round((stats.interviews / stats.applied) * 100)}%` : "0%"}
            </p>

            <p className="text-[#667085] text-xs mt-2">
              Based on your currently tracked applications.
            </p>
          </div>

        </div>
      </section>

      <footer className="flex justify-between gap-2 py-4.5 px-0.5 text-[#98a2b3] text-[9px] max-[600px]:flex-col">
        <span>
          Placement AI • Local AI + n8n + Gmail + SQLite
        </span>

        <span>
          API: {API_URL}
        </span>
      </footer>
    </div>
  );
}