const test = require("node:test");
const assert = require("node:assert/strict");
const { HOUR_MS, getOpenTicketAge } = require("../openTicketAge");

const createdAt = new Date("2026-12-25T09:18:00+05:30");
const exampleTickets = [
    { id: "TKT-22720", createdAt: new Date("2026-12-25T03:48:28.000Z") },
    { id: "TKT-22721", createdAt: new Date("2026-12-25T03:48:28.000Z") },
    { id: "TKT-22722", createdAt: new Date("2026-12-25T03:48:28.000Z") },
    { id: "TKT-22723", createdAt: new Date("2026-12-25T04:06:00.000Z") },
];
const exampleTicketIds = exampleTickets.map(item => item.id);
const ticket = (status, id = "TKT-22720") => ({
    id,
    status,
    createdAt: exampleTickets.find(item => item.id === id)?.createdAt || createdAt,
});
const atIST = value => new Date(`${value}+05:30`);

test("does not classify a ticket as overdue on its creation date", () => {
    const age = getOpenTicketAge(ticket("Open"), atIST("2026-12-25T23:59:00"));
    assert.equal(age.ageBand, null);
    assert.equal(age.eligibleAt, atIST("2026-12-27T00:00:00").toISOString());
});

test("keeps all four reported tickets out of overdue bands before their IST eligibility time", () => {
    for (const day of ["2026-12-25T23:59:00", "2026-12-26T23:59:59"]) {
        for (const id of exampleTicketIds) {
            const age = getOpenTicketAge(ticket("Open", id), atIST(day));
            assert.equal(age.ageBand, null, `${id} should not be overdue at ${day} IST`);
        }
    }
});

test("does not classify a ticket as overdue during the following calendar day", () => {
    const age = getOpenTicketAge(ticket("Open"), atIST("2026-12-26T23:59:59"));
    assert.equal(age.ageBand, null);
});

test("becomes eligible exactly at midnight IST two calendar days after creation", () => {
    const age = getOpenTicketAge(ticket("Open"), atIST("2026-12-27T00:00:00"));
    assert.equal(age.ageBand, "under24");
    assert.equal(age.overdueAgeMs, 0);
});

test("all four reported tickets enter Overdue Less Than 24 Hours at eligibility if still open", () => {
    for (const id of exampleTicketIds) {
        const age = getOpenTicketAge(ticket("Open", id), atIST("2026-12-27T00:00:00"));
        assert.equal(age.ageBand, "under24", `${id} should enter the under-24 band at eligibility`);
        assert.equal(age.overdueAgeMs, 0);
    }
});

test("uses overdue age from eligibility time for the less-than-24-hour band", () => {
    const age = getOpenTicketAge(ticket("Open"), atIST("2026-12-27T00:01:00"));
    assert.equal(age.ageBand, "under24");
    assert.equal(age.overdueAgeMs, 60_000);
});

test("keeps resolved, closed, and completed tickets out of overdue bands", () => {
    for (const id of exampleTicketIds) {
        for (const status of ["Resolved", "Closed", "Completed"]) {
            assert.equal(getOpenTicketAge(ticket(status, id), atIST("2026-12-27T00:01:00")), null, `${id} with status ${status} must stay excluded`);
        }
    }
});

test("uses eligibility-based age boundaries for all overdue bands", () => {
    const eligibleAt = atIST("2026-12-27T00:00:00");
    const openTicket = ticket("Open");
    assert.equal(getOpenTicketAge(openTicket, new Date(eligibleAt.getTime() + 24 * HOUR_MS)).ageBand, "hours24to48");
    assert.equal(getOpenTicketAge(openTicket, new Date(eligibleAt.getTime() + 48 * HOUR_MS)).ageBand, "hours48to72");
    assert.equal(getOpenTicketAge(openTicket, new Date(eligibleAt.getTime() + 72 * HOUR_MS)).ageBand, "hours48to72");
    assert.equal(getOpenTicketAge(openTicket, new Date(eligibleAt.getTime() + 72 * HOUR_MS + 1)).ageBand, "over72");
});

test("excludes tickets that were resolved before the eligibility deadline", () => {
    const resolvedBeforeEligibility = ticket("Resolved");
    assert.equal(getOpenTicketAge(resolvedBeforeEligibility, atIST("2026-12-26T23:59:59")), null);
    assert.equal(getOpenTicketAge(resolvedBeforeEligibility, atIST("2026-12-27T00:00:00")), null);
});
