const test = require("node:test");
const assert = require("node:assert/strict");
const { HOUR_MS, getOpenTicketAge } = require("../openTicketAge");

const now = new Date("2026-12-23T12:00:00.000Z");
const openTicketFrom = hoursAgo => ({
    status: "Open",
    createdAt: new Date(now.getTime() - hoursAgo * HOUR_MS),
});

test("groups open tickets at the requested example ages", () => {
    assert.equal(getOpenTicketAge(openTicketFrom(5), now).ageBand, "under24");
    assert.equal(getOpenTicketAge(openTicketFrom(30), now).ageBand, "hours24to48");
    assert.equal(getOpenTicketAge(openTicketFrom(60), now).ageBand, "hours48to72");
    assert.equal(getOpenTicketAge(openTicketFrom(96), now).ageBand, "over72");
});

test("uses inclusive 24, 48, and 72 hour band boundaries", () => {
    assert.equal(getOpenTicketAge(openTicketFrom(24), now).ageBand, "hours24to48");
    assert.equal(getOpenTicketAge(openTicketFrom(48), now).ageBand, "hours48to72");
    assert.equal(getOpenTicketAge(openTicketFrom(72), now).ageBand, "hours48to72");
    assert.equal(getOpenTicketAge(openTicketFrom(72.01), now).ageBand, "over72");
});

test("excludes closed and resolved tickets from the open tracker", () => {
    assert.equal(getOpenTicketAge({ ...openTicketFrom(96), status: "Closed" }, now), null);
    assert.equal(getOpenTicketAge({ ...openTicketFrom(96), status: "Resolved" }, now), null);
});

test("reopened open tickets keep their original creation age", () => {
    const reopened = { ...openTicketFrom(96), timeline: [{ action: "Reopened", date: now.toISOString() }] };
    assert.equal(getOpenTicketAge(reopened, now).ageBand, "over72");
});
