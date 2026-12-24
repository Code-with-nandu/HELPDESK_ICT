import React, { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../constants/api";

const ageBands = [
  { id: "under24", label: "Open Less Than 24 Hours", tone: "#16835d" },
  { id: "hours24to48", label: "Open 24–48 Hours", tone: "#2563eb" },
  { id: "hours48to72", label: "Open 48–72 Hours", tone: "#c47a08" },
  { id: "over72", label: "Open More Than 72 Hours", tone: "#dc4c4c" },
];

export function OpenTicketAgeView({ activeAgeBand, setSelTicket, switchView }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    let live = true;
    const refresh = () => axios.get(`${BASE_URL}/tickets/open-age`)
      .then(r => { if (live) { setData(r.data); setError(""); } })
      .catch(() => { if (live) setError("Open tickets could not be loaded."); });
    refresh();
    const fetchTimer = setInterval(refresh, 30_000);
    const clockTimer = setInterval(() => setClock(Date.now()), 30_000);
    return () => { live = false; clearInterval(fetchTimer); clearInterval(clockTimer); };
  }, []);

  const activeBand = ageBands.find(b => b.id === activeAgeBand) || ageBands[0];
  const tickets = (data?.tickets || []).filter(t => t.ageBand === activeBand.id);
  const ageLabel = ticket => {
    const serverAt = new Date(data?.serverNow || clock).getTime();
    const ageMs = Math.max(0, Number(ticket.ageMs || 0) + clock - serverAt);
    const hours = Math.floor(ageMs / 3_600_000);
    const minutes = Math.floor((ageMs % 3_600_000) / 60_000);
    return hours > 72 ? `${Math.floor(hours / 24)} days ${hours % 24} hours` : `${hours} hours ${minutes} min`;
  };
  const assignees = value => !Array.isArray(value) || !value.length ? "Unassigned" : value.map(a => typeof a === "string" ? a : a.name).filter(Boolean).join(", ");

  return <div style={{ fontFamily: "'DM Sans',Arial,sans-serif", color: "#17243a" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
      <div><h1 style={{ margin: 0, fontSize: 24 }}>Open Ticket Age Tracker</h1><div style={{ marginTop: 5, color: "#8793a5", fontSize: 12 }}>{activeBand.label}</div></div>
      <button type="button" onClick={() => switchView("new-dashboard")} style={{ border: "1px solid #dbe3ee", borderRadius: 8, background: "#fff", color: "#2563eb", padding: "9px 12px", fontWeight: 600, cursor: "pointer" }}>← Back to Dashboard</button>
    </div>
    {error && <div style={{ padding: 12, borderRadius: 9, background: "#fff7ed", color: "#9a3412", fontSize: 13 }}>{error}</div>}
    {!error && <div style={{ overflowX: "auto", background: "#fff", border: "1px solid #e8edf4", borderRadius: 12 }}>
      <table style={{ width: "100%", minWidth: 1080, borderCollapse: "collapse", fontSize: 12 }}>
        <thead><tr>{["Ticket ID", "Subject", "Organization", "Department", "Assigned Person", "Created By", "Created At", "Total Time Open", "Priority", "Status"].map(label => <th key={label} style={{ textAlign: "left", padding: "11px 9px", color: "#748198", fontSize: 10, textTransform: "uppercase", letterSpacing: ".04em", borderBottom: "1px solid #edf0f5", whiteSpace: "nowrap" }}>{label}</th>)}</tr></thead>
        <tbody>{tickets.map(t => <tr key={t.id} onClick={() => setSelTicket({ ...t, created: new Date(t.createdAt), updated: new Date(t.updatedAt || t.createdAt), assignees: Array.isArray(t.assignees) ? t.assignees : [] })} style={{ cursor: "pointer" }}>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", fontFamily: "monospace", fontWeight: 700, color: "#356fc8", whiteSpace: "nowrap" }}>{t.id}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", minWidth: 190, fontWeight: 600 }}>{t.summary || "Untitled ticket"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{t.org || "—"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{t.department || "—"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", minWidth: 120 }}>{assignees(t.assignees)}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{t.reportedBy || "—"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", whiteSpace: "nowrap" }}>{new Date(t.createdAt).toLocaleString()}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", fontWeight: 700, color: activeBand.tone, whiteSpace: "nowrap" }}>{ageLabel(t)}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{t.priority || "Standard"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{t.status}</td>
        </tr>)}{data && !tickets.length && <tr><td colSpan="10" style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>No tickets in this age band.</td></tr>}{!data && !error && <tr><td colSpan="10" style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>Loading open tickets…</td></tr>}</tbody>
      </table>
    </div>}
  </div>;
}
