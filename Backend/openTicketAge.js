const HOUR_MS = 60 * 60 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;

function getISTOverdueEligibilityTime(createdAt) {
    const created = new Date(createdAt);
    if (Number.isNaN(created.getTime())) return null;
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(created);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day) + 2) - IST_OFFSET_MS);
}

function getOpenTicketAge(ticket, now = new Date()) {
    if (!ticket || ticket.status !== "Open") return null;
    const createdAt = new Date(ticket.createdAt);
    const nowAt = new Date(now);
    if (Number.isNaN(createdAt.getTime()) || Number.isNaN(nowAt.getTime())) return null;
    const ageMs = Math.max(0, nowAt.getTime() - createdAt.getTime());
    const ageHours = ageMs / HOUR_MS;
    const eligibleAt = getISTOverdueEligibilityTime(createdAt);
    if (!eligibleAt) return null;
    const overdueAgeMs = nowAt.getTime() - eligibleAt.getTime();
    const ageBand = overdueAgeMs < 0 ? null
        : overdueAgeMs < 24 * HOUR_MS ? "under24"
        : overdueAgeMs < 48 * HOUR_MS ? "hours24to48"
        : overdueAgeMs <= 72 * HOUR_MS ? "hours48to72"
        : "over72";
    return { ageMs, ageHours, ageBand, eligibleAt: eligibleAt.toISOString(), overdueAgeMs: Math.max(0, overdueAgeMs) };
}

module.exports = { HOUR_MS, getISTOverdueEligibilityTime, getOpenTicketAge };
