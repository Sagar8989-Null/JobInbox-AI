import { useEffect, useMemo, useState } from "react";
import { getEmails, updateEmailStatus, } from "../api";
import DOMPurify from "dompurify";

import type { ApplicationFilter, ApplicationStatus, EmailType, DetailProps, OpportunityModalProps, StatusSelectProps, TypeBadgeProps, EmailRecord, } from "../type";

const STATUS_OPTIONS = ["NOT_APPLIED", "APPLIED", "ASSESSMENT", "INTERVIEW", "SELECTED", "REJECTED",];

function prettyStatus(value = "") {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function TypeBadge({ type }: TypeBadgeProps) {

  const map: Record<EmailType, string> = {
    JOB_OPPORTUNITY: "Job",
    ASSESSMENT: "Assessment",
    INTERVIEW: "Interview",
    SELECTION: "Selection",
    REJECTION: "Rejection",
    OTHER: "Review",
  };

  const classes: Partial<Record<EmailType, string>> = {
    JOB_OPPORTUNITY: "bg-[#eef4ff] text-[#3659a8]",
    ASSESSMENT: "bg-[#fff7e8] text-[#a15c00]",
    INTERVIEW: "bg-[#f2edff] text-[#6c35a8]",
    SELECTION: "bg-[#ecfdf3] text-[#16734a]",
    REJECTION: "bg-[#fff1f3] text-[#b4233f]",
  };

  return (
    <span className={`inline-block rounded-full px-2 py-1.25 text-[9px] font-extrabold uppercase ${classes[type] || "bg-[#f2f4f7] text-[#667085]"}`} >
      {map[type] || "Review"}
    </span>
  );
}

function StatusSelect({
  value,
  onChange,
}: StatusSelectProps) {

  const classes: Partial<
    Record<ApplicationStatus, string>
  > = {
    APPLIED:
      "bg-[#eef4ff] text-[#3659a8]",

    ASSESSMENT:
      "bg-[#fff7e8] text-[#a15c00]",

    INTERVIEW:
      "bg-[#f2edff] text-[#6c35a8]",

    SELECTED:
      "bg-[#ecfdf3] text-[#16734a]",

    REJECTED:
      "bg-[#fff1f3] text-[#b4233f]",
  };

  const STATUS_OPTIONS: ApplicationStatus[] = [
    "NOT_APPLIED",
    "APPLIED",
    "ASSESSMENT",
    "INTERVIEW",
    "SELECTED",
    "REJECTED",
  ];

  return (
    <select
      value={value || "NOT_APPLIED"}
      onChange={(e) =>
        onChange(
          e.target.value as ApplicationStatus
        )
      }
      className={`border-0 outline-none rounded-full px-2.25 py-1.75 text-[9px] font-extrabold uppercase ${classes[value] ||
        "bg-[#f2f4f7] text-[#475467]"
        }`}
    >
      {STATUS_OPTIONS.map((status) => (
        <option
          key={status}
          value={status}
        >
          {prettyStatus(status)}
        </option>
      ))}
    </select>
  );
}

function Detail({
  label,
  value,
}: DetailProps) {
  return (
    <div className="border border-[#edf0f5] rounded-[10px] p-3">
      <span className="block text-[#98a2b3] text-[10px] mb-1.25">
        {label}
      </span>

      <strong className="text-xs text-[#344054]">
        {value || "Not provided"}
      </strong>
    </div>
  );
}

function OpportunityModal({ selected, onClose }: OpportunityModalProps) {
  if (!selected) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(16,24,40,0.48)] grid place-items-center p-5 z-50" onClick={onClose} >
      <div className="w-[min(720px,100%)] max-h-[90vh] overflow-auto bg-white rounded-2xl shadow-[0_25px_80px_rgba(16,24,40,0.22)]" onClick={(e) => e.stopPropagation()} >

        <div className="px-5.5 py-5.5 border-b border-[#edf0f5] flex justify-between">
          <div>
            <span className="block text-[10px] font-extrabold tracking-[1.3px] text-[#7c3aed] mb-1.75">
              EMAIL DETAILS
            </span>

            <h3 className="m-0 text-xl font-bold">
              {selected.company || "Unknown company"}
            </h3>
          </div>

          <button onClick={onClose} className="border-0 bg-[#f2f4f7] rounded-full w-7.5 h-7.5 text-xl text-[#667085]" >
            ×
          </button>
        </div>

        <div className="p-5 px-5.5 grid grid-cols-2 gap-3.25 max-[600px]:grid-cols-1">
          <Detail label="Role" value={selected.role} />
          <Detail label="Package" value={selected.package} />
          <Detail label="Eligibility" value={selected.eligibility} />
          <Detail label="Deadline" value={selected.deadline} />
          <Detail label="Location" value={selected.location} />
          <Detail label="Type" value={prettyStatus(selected.email_type)} />
        </div>

        {selected.application_url && (
          <a href={selected.application_url} target="_blank" rel="noreferrer" className="inline-block mx-5.5 mb-5 text-[#6941c6] text-xs font-extrabold no-underline" >
            Open application link ↗
          </a>
        )}

        <div className="mx-5.5 mb-5.5">
          <h4 className="m-0 mb-2 text-xs">
            Original email
          </h4>

          <p className="text-[#667085] text-[11px]">
            {selected.subject}
          </p>

          <div className="bg-[#f8f9fc] border border-[#edf0f5] rounded-[9px] p-3.25 text-[10px] leading-[1.6] text-[#475467]">
            <div
              className=" email-body [&_p]:mb-3 [&_strong]:font-semibold [&_a]:text-blue-600 [&_a]:underline [&_ul]:pl-5 [&_ol]:pl-5 [&_li]:mb-1 "
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(selected.textAsHtml),
              }}
            />
          </div>

        </div>

      </div>
    </div>
  );
}

export default function Opportunities() {

  const [emails, setEmails] = useState<EmailRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [filter, setFilter] = useState<ApplicationFilter>("ALL");
  const [search, setSearch] = useState<string>("");
  const [selected, setSelected] = useState<EmailRecord | null>(null);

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

  const updateStatus = async (
    id: number,
    status: ApplicationStatus
  ): Promise<void> => {
    try {
      await updateEmailStatus(id, status);

      setEmails((current) =>
        current.map((item) =>
          item.id === id
            ? {
              ...item,
              application_status:
                status,
            }
            : item
        )
      );

      setSelected((current) =>
        current?.id === id
          ? {
            ...current,
            application_status:
              status,
          }
          : current
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update status."
      );
    }
  };

  const filteredEmails = useMemo<EmailRecord[]>(() => {
    const q = search.trim().toLowerCase();

    return emails.filter((item) => {

      const matchesFilter =
        filter === "ALL" ||
        item.application_status === filter ||
        item.email_type === filter;

      const haystack = [
        item.company,
        item.role,
        item.subject,
        item.email_type,
        item.application_status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        (!q || haystack.includes(q))
      );
    });

  }, [emails, filter, search]);

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#172033] px-10.5 py-8.5 max-[800px]:px-4.5 max-[800px]:py-6">

      <header className="flex justify-between gap-5 items-start mb-7 max-[600px]:flex-col">
        <div>
          <p className="m-0 mb-1.75 text-[10px] font-extrabold tracking-[1.3px] text-[#7c3aed]">
            PLACEMENT AUTOMATION
          </p>

          <h2 className="m-0 text-[28px] font-bold tracking-[-0.7px]">
            Opportunities
          </h2>

          <p className="text-[#667085] mt-1.75 mb-0 text-[13px]">
            AI-processed emails from your placement inbox.
          </p>
        </div>

        <button onClick={loadEmails} className="border border-[#d8dee9] bg-white rounded-lg px-3.25 py-2.25 text-[#344054] text-xs hover:bg-gray-50" >
          ↻ Refresh
        </button>
      </header>

      {error && (
        <div className="bg-[#fff1f3] text-[#b4233f] border border-[#ffd6dc] px-3.25 py-2.5 rounded-[9px] flex justify-between mb-3.75 text-xs">
          <span>{error}</span>
          <button onClick={() => setError("")} className="border-0 bg-transparent text-inherit text-lg" > × </button>
        </div>
      )}

      <section className="bg-white border border-[#e9edf4] rounded-[14px] overflow-hidden">

        <div className="px-5.5 py-5 border-b border-[#edf0f5] flex justify-between gap-4.5 items-center max-[800px]:flex-col max-[800px]:items-stretch">

          <div>
            <h3 className="m-0 text-base font-semibold">
              Placement Opportunities
            </h3>

            <p className="m-0 mt-1.25 text-[#667085] text-[11px]">
              Track all placement emails received by the system.
            </p>
          </div>

          <div className="flex gap-2 max-[800px]:flex-col">

            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company, role..."
              className="w-52.5 border border-[#dfe4ec] rounded-lg px-2.75 py-2.25 outline-none text-xs text-[#344054] focus:border-[#a78bfa] max-[800px]:w-full" />

            <select value={filter} onChange={(e) => setFilter(e.target.value as "ALL" | ApplicationStatus)}
              className="border border-[#dfe4ec] rounded-lg px-2.75 py-2.25 outline-none bg-white text-xs text-[#344054] focus:border-[#a78bfa]" >
              <option value="ALL">All</option>

              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {prettyStatus(status)}
                </option>
              ))}

              <option value="JOB_OPPORTUNITY">
                Job Opportunity
              </option>

              <option value="ASSESSMENT">
                Assessment
              </option>

              <option value="INTERVIEW">
                Interview Email
              </option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-18 text-center text-[#667085] text-xs">
            Loading placement records...
          </div>
        ) : filteredEmails.length === 0 ? (
          <div className="p-18 text-center text-[#667085]">

            <div className="mx-auto mb-3 w-11 h-11 rounded-xl grid place-items-center bg-[#f1edff] text-[#7c3aed]">
              ✉
            </div>

            <h4 className="m-0 text-sm text-[#344054]">
              No placement emails found
            </h4>

            <p className="max-w-110 mx-auto mt-1.75 text-xs leading-[1.6]">
              Start the n8n workflow and send a test placement email
              to populate this dashboard.
            </p>
          </div>
        ) : (

          <div className="overflow-x-auto">
            <table className="w-full min-w-230 border-collapse">

              <thead>
                <tr>
                  {["COMPANY", "ROLE", "PACKAGE", "DEADLINE", "TYPE", "STATUS", "",].map((heading) => (
                    <th key={heading} className="bg-[#fafbfc] text-[#98a2b3] text-[9px] tracking-[0.8px] font-extrabold text-left px-4.5 py-3 border-b border-[#edf0f5]" >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredEmails.map((item) => (
                  <tr key={item.id} className="hover:bg-[#fcfcfe]" >
                    <td className="px-4.5 py-3.75 text-xs border-b border-[#f0f2f6]">

                      <div className="flex items-center gap-2.5">
                        <div className="w-8.25 h-8.25 grid place-items-center rounded-[9px] bg-[#f1edff] text-[#7c3aed] font-extrabold shrink-0">
                          {(item.company || "?").slice(0, 1).toUpperCase()}
                        </div>

                        <div>
                          <strong className="block text-[#1d2939] text-xs">
                            {item.company || "Unknown company"}
                          </strong>

                          <small className="block text-[#98a2b3] mt-0.75 text-[9px]">
                            {item.sender || "Unknown sender"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td className="px-4.5 py-3.75 text-xs text-[#475467] border-b border-[#f0f2f6]">
                      {item.role || "—"}
                    </td>

                    <td className="px-4.5 py-3.75 text-xs text-[#475467] border-b border-[#f0f2f6]">
                      {item.package || "—"}
                    </td>

                    <td className="px-4.5 py-3.75 text-xs text-[#475467] border-b border-[#f0f2f6]">
                      {item.deadline || "—"}
                    </td>

                    <td className="px-4.5 py-3.75 border-b border-[#f0f2f6]">
                      <TypeBadge type={item.email_type} />
                    </td>

                    <td className="px-4.5 py-3.75 border-b border-[#f0f2f6]">
                      <StatusSelect value={item.application_status} onChange={(value) => updateStatus(item.id, value)} />
                    </td>

                    <td className="px-4.5 py-3.75 border-b border-[#f0f2f6]">
                      <button onClick={() => setSelected(item)} className="border-0 bg-transparent text-[#6941c6] text-[11px] font-bold" >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>

      <footer className="flex justify-between gap-2 py-4.5 px-0.5 text-[#98a2b3] text-[9px] max-[600px]:flex-col">
        <span>
          Placement AI • Local AI + n8n + Gmail + SQLite
        </span>

        <span>
          {filteredEmails.length} opportunities
        </span>
      </footer>

      <OpportunityModal selected={selected} onClose={() => setSelected(null)} />
    </div>
  );
}