const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { createSessionToken, requireSessionSecret, verifySessionToken } = require("../sessionTokens");

const secret = "test-session-secret-with-at-least-32-bytes";
const user = { id: 17, password: "$2a$10$existingPasswordHash" };

test("requires a configured session secret with at least 32 bytes", () => {
    assert.throws(() => requireSessionSecret({}), /SESSION_SECRET is required/);
    assert.throws(() => requireSessionSecret({ JWT_SECRET: secret }), /SESSION_SECRET is required/);
    assert.throws(() => requireSessionSecret({ SESSION_SECRET: "too-short" }), /at least 32 bytes/);
    assert.equal(requireSessionSecret({ SESSION_SECRET: secret }), secret);
});

test("creates and verifies a signed session token", () => {
    const token = createSessionToken(user, secret, 1_800_000_000_000);
    assert.equal(verifySessionToken(token, user, secret, 1_800_000_000_001), true);
    assert.equal(verifySessionToken(token, { ...user, id: 18 }, secret, 1_800_000_000_001), false);
    assert.equal(verifySessionToken(token, user, "another-session-secret-with-32-bytes", 1_800_000_000_001), false);
    assert.equal(verifySessionToken(token, user, secret, 1_900_000_000_000), false);
});

test("continues to verify non-expired password-hash-signed sessions", () => {
    const expires = 1_800_000_000_000 + 60_000;
    const payload = `${user.id}.${expires}`;
    const signature = crypto.createHmac("sha256", user.password).update(payload).digest("hex");
    assert.equal(verifySessionToken(`${payload}.${signature}`, user, secret, 1_800_000_000_000), true);
});

test("rejects malformed signatures", () => {
    assert.equal(verifySessionToken("17.1800000000000.invalid", user, secret, 1), false);
});
