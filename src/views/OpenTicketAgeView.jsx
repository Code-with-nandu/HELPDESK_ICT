import React, { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../constants/api";

const ageBands = [
  { id: "under24", label: "Overdue Less Than 24 Hours", tone: "#16835d", bg: "#ecfdf5" },
  { id: "hours24to48", label: "Overdue 24–48 Hours", tone: "#2563eb", bg: "#eff6ff" },
  { id: "hours48to72", label: "Overdue 48–72 Hours", tone: "#c47a08", bg: "#fffbeb" },
  { id: "over72", label: "Overdue More Than 72 Hours", tone: "#dc4c4c", bg: "#fef2f2" },
];
const pageStyle = { fontFamily: "'DM Sans',Arial,sans-serif", color: "#17243a" };
const backButtonStyle = { border: "1px solid #dbe3ee", borderRadius: 8, background: "#fff", color: "#2563eb", padding: "9px 12px", fontWeight: 600, cursor: "pointer" };

function useOpenTicketAges(enabled = true) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    if (!enabled) return undefined;
    let live = true;
    const refresh = () => axios.get(`${BASE_URL}/tickets/open-age`)
      .then(r => { if (live) { setData(r.data); setError(""); } })
      .catch(() => { if (live) setError("Open tickets could not be loaded."); });
    refresh();
    const fetchTimer = setInterval(refresh, 5_000);
    const clockTimer = setInterval(() => setClock(Date.now()), 5_000);
    return () => { live = false; clearInterval(fetchTimer); clearInterval(clockTimer); };
  }, [enabled]);

  return { data, error, clock };
}

export function OpenTicketAgeView({ setActiveAgeBand, setSelTicket, switchView }) {
  const { data, error, clock } = useOpenTicketAges();
  const [selectedAgeBand, setSelectedAgeBand] = useState("under24");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rulesHovered, setRulesHovered] = useState(false);
  const showRules = rulesOpen || rulesHovered;

  return <div style={pageStyle}>
    <div onMouseEnter={() => setRulesHovered(true)} onMouseLeave={() => setRulesHovered(false)}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
      <button type="button" aria-expanded={showRules} aria-controls="overdue-ticket-rules" onFocus={() => setRulesHovered(true)} onBlur={() => setRulesHovered(false)} onClick={() => { if (rulesOpen) { setRulesOpen(false); setRulesHovered(false); } else setRulesOpen(true); }} style={{ margin: 0, padding: 0, border: 0, background: "none", color: "inherit", font: "inherit", fontSize: 24, fontWeight: 700, cursor: "pointer", textAlign: "left" }}>Overdue Ticket</button>
      <button type="button" onClick={() => Number(window.history.state?.appIndex) > 0 ? window.history.back() : switchView("new-dashboard")} style={backButtonStyle}>← Back to Dashboard</button>
    </div>
    <div id="overdue-ticket-rules" aria-hidden={!showRules} style={{ display: "grid", gridTemplateRows: showRules ? "1fr" : "0fr", opacity: showRules ? 1 : 0, transition: "grid-template-rows 220ms ease, opacity 180ms ease", marginBottom: showRules ? 16 : 0 }}>
      <div style={{ minHeight: 0, overflow: "hidden" }}>
        <section aria-label="Overdue Ticket calculation rules" style={{ padding: "15px 17px", border: "1px solid #e2e8f0", borderRadius: 12, background: "#fff", boxShadow: "0 3px 12px rgba(24,48,86,.035)" }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 14, color: "#26364e" }}>Overdue Ticket – Calculation Rules (IST)</h2>
          <ul style={{ margin: 0, paddingLeft: 19, display: "grid", gap: 6, color: "#526075", fontSize: 12, lineHeight: 1.5 }}>
            <li>Tickets remain under Open Tickets for exactly 24 hours from their Created At timestamp (Asia/Kolkata).</li>
            <li>Only tickets that are still in Open status move to Overdue Tickets.</li>
          </ul>
          <div style={{ marginTop: 11, padding: "9px 11px", borderRadius: 8, background: "#f8fafc", color: "#526075", fontSize: 12, lineHeight: 1.55 }}>
            <b style={{ color: "#26364e" }}>Example: ticket created on 26/12/2026 at 08:00 AM IST</b><br />
            26/12/2026: remains Open · 27/12/2026 before 08:00 AM: remains Open · 27/12/2026 at 08:00 AM: moves to Overdue Tickets if still Open.
          </div>
        </section>
      </div>
    </div>
    </div>
    <div style={{ color: "#8793a5", fontSize: 11, marginBottom: 12 }}>Elapsed time refreshes automatically</div>
    <div className="nd-age-tabs">{ageBands.map(band => <button key={band.id} type="button" aria-pressed={selectedAgeBand === band.id} onClick={() => { setSelectedAgeBand(band.id); setActiveAgeBand(band.id); }} className={selectedAgeBand === band.id ? "nd-age-tab active" : "nd-age-tab"} style={{ "--age-tone": band.tone, "--age-bg": band.bg }}><span>{band.label}</span><b>{data ? Number(data.counts?.[band.id] || 0).toLocaleString() : "—"}</b></button>)}</div>
    <div style={{ marginTop: 16 }}><OpenTicketAgeDetailsView embedded activeAgeBand={selectedAgeBand} sharedData={data} sharedError={error} sharedClock={clock} setSelTicket={setSelTicket} switchView={switchView} /></div>
    <style>{`.nd-age-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.nd-age-tab{min-height:76px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:7px;padding:11px 13px;border:1px solid #e4e9f0;border-radius:10px;background:#fff;color:#607087;text-align:left;cursor:pointer;font:600 11px 'DM Sans',Arial,sans-serif}.nd-age-tab b{font-size:19px;color:#26364e}.nd-age-tab:hover,.nd-age-tab.active{border-color:var(--age-tone);background:var(--age-bg)}@media(max-width:760px){.nd-age-tabs{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.nd-age-tab{min-height:68px;padding:10px}.nd-age-tab span{line-height:1.35}}`}</style>
  </div>;
}

export function OpenTicketAgeDetailsView({ activeAgeBand, setSelTicket, switchView, embedded = false, sharedData, sharedError, sharedClock }) {
  const polledData = useOpenTicketAges(!embedded);
  const { data, error, clock } = embedded
    ? { data: sharedData, error: sharedError, clock: sharedClock }
    : polledData;
  const activeBand = ageBands.find(band => band.id === activeAgeBand) || ageBands[0];
  const tickets = (data?.tickets || []).filter(ticket => ticket.status === "Open" && ticket.ageBand === activeBand.id);
  const ageLabel = ticket => {
    const createdAt = new Date(ticket.createdAt).getTime();
    const eligibleAt = new Date(ticket.eligibleAt).getTime();
    const ageStart = Number.isNaN(eligibleAt) ? createdAt : eligibleAt;
    const elapsedMs = Math.max(0, clock - ageStart);
    const totalHours = Math.floor(elapsedMs / 3_600_000);
    const minutes = Math.floor((elapsedMs % 3_600_000) / 60_000);
    return totalHours > 72 ? `${Math.floor(totalHours / 24)} days ${totalHours % 24} hours` : `${totalHours} hours ${minutes} min`;
  };
  const assignees = value => !Array.isArray(value) || !value.length ? "Unassigned" : value.map(person => typeof person === "string" ? person : person.name).filter(Boolean).join(", ");

  return <div style={pageStyle}>
    {!embedded && <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
      <div><h1 style={{ margin: 0, fontSize: 24 }}>Overdue Ticket</h1><div style={{ marginTop: 5, color: "#8793a5", fontSize: 12 }}>{activeBand.label}</div></div>
      <button type="button" onClick={() => Number(window.history.state?.appIndex) >= 2 ? window.history.go(-2) : switchView("new-dashboard")} style={backButtonStyle}>← Back to Dashboard</button>
    </div>}
    {error && <div style={{ padding: 12, borderRadius: 9, background: "#fff7ed", color: "#9a3412", fontSize: 13 }}>{error}</div>}
    {!error && <div style={{ overflowX: "auto", background: "#fff", border: "1px solid #e8edf4", borderRadius: 12 }}>
      <table style={{ width: "100%", minWidth: 1080, borderCollapse: "collapse", fontSize: 12 }}>
        <thead><tr>{["Ticket ID", "Subject", "Organization", "Department", "Assigned Person", "Created By", "Created At", "Total Time Open", "Priority", "Status"].map(label => <th key={label} style={{ textAlign: "left", padding: "11px 9px", color: "#748198", fontSize: 10, textTransform: "uppercase", letterSpacing: ".04em", borderBottom: "1px solid #edf0f5", whiteSpace: "nowrap" }}>{label}</th>)}</tr></thead>
        <tbody>{tickets.map(ticket => <tr key={ticket.id} onClick={() => setSelTicket({ ...ticket, created: new Date(ticket.createdAt), updated: new Date(ticket.updatedAt || ticket.createdAt), assignees: Array.isArray(ticket.assignees) ? ticket.assignees : [] })} style={{ cursor: "pointer" }}>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", fontFamily: "monospace", fontWeight: 700, color: "#356fc8", whiteSpace: "nowrap" }}>{ticket.id}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", minWidth: 190, fontWeight: 600 }}>{ticket.summary || "Untitled ticket"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{ticket.org || "—"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{ticket.department || "—"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", minWidth: 120 }}>{assignees(ticket.assignees)}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{ticket.reportedBy || "—"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", whiteSpace: "nowrap" }}>{new Date(ticket.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6", fontWeight: 700, color: activeBand.tone, whiteSpace: "nowrap" }}>{ageLabel(ticket)}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{ticket.priority || "Standard"}</td>
          <td style={{ padding: "11px 9px", borderBottom: "1px solid #f0f2f6" }}>{ticket.status}</td>
        </tr>)}{data && !tickets.length && <tr><td colSpan="10" style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>No tickets in this age band.</td></tr>}{!data && !error && <tr><td colSpan="10" style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>Loading open tickets…</td></tr>}</tbody>
      </table>
    </div>}
  </div>;
}
