const HOUR_MS = 60 * 60 * 1000;

function getOpenTicketAge(ticket, now = new Date()) {
    if (!ticket || ticket.status !== "Open") return null;
    const createdAt = new Date(ticket.createdAt);
    const nowAt = new Date(now);
    if (Number.isNaN(createdAt.getTime()) || Number.isNaN(nowAt.getTime())) return null;
    const ageMs = Math.max(0, nowAt.getTime() - createdAt.getTime());
    const ageHours = ageMs / HOUR_MS;
    const ageBand = ageHours < 24 ? "under24"
        : ageHours < 48 ? "hours24to48"
        : ageHours <= 72 ? "hours48to72"
        : "over72";
    return { ageMs, ageHours, ageBand };
}

module.exports = { HOUR_MS, getOpenTicketAge };
