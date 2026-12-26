const test = require("node:test");
const assert = require("node:assert/strict");
const { HOUR_MS, getISTOverdueEligibilityTime, getOpenTicketAge } = require("../openTicketAge");

const atIST = value => new Date(`${value}+05:30`);
const ticket = (status = "Open", createdAt = atIST("2026-12-26T08:00:00")) => ({ status, createdAt });

test("sets eligibility exactly 24 hours after creation, independent of the server timezone", () => {
    const createdAt = atIST("2026-12-26T08:00:00");
    assert.equal(getISTOverdueEligibilityTime(createdAt).toISOString(), atIST("2026-12-27T08:00:00").toISOString());
});

test("keeps an open ticket out of overdue before the exact 24-hour boundary", () => {
    const item = ticket();
    assert.equal(getOpenTicketAge(item, atIST("2026-12-27T07:59:59.999")).ageBand, null);
});

test("moves an open ticket to overdue exactly at Created At plus 24 hours", () => {
    const age = getOpenTicketAge(ticket(), atIST("2026-12-27T08:00:00"));
    assert.equal(age.ageBand, "under24");
    assert.equal(age.overdueAgeMs, 0);
});

test("keeps the overdue bands based on time elapsed after the exact eligibility time", () => {
    const createdAt = atIST("2026-12-26T08:00:00");
    assert.equal(getOpenTicketAge(ticket("Open", createdAt), new Date(createdAt.getTime() + 48 * HOUR_MS)).ageBand, "hours24to48");
    assert.equal(getOpenTicketAge(ticket("Open", createdAt), new Date(createdAt.getTime() + 72 * HOUR_MS)).ageBand, "hours48to72");
    assert.equal(getOpenTicketAge(ticket("Open", createdAt), new Date(createdAt.getTime() + 96 * HOUR_MS + 1)).ageBand, "over72");
});

test("excludes non-open statuses, including Pending, at and after eligibility", () => {
    for (const status of ["Closed", "Resolved", "Pending", "Completed"]) {
        assert.equal(getOpenTicketAge(ticket(status), atIST("2026-12-27T08:00:00")), null);
    }
});

test("reopened tickets use their original creation timestamp", () => {
    const originalCreatedAt = atIST("2026-12-26T08:00:00");
    assert.equal(getOpenTicketAge(ticket("Open", originalCreatedAt), atIST("2026-12-27T08:00:00")).ageBand, "under24");
});
