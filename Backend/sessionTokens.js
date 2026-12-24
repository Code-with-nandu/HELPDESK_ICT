const crypto = require("crypto");

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function requireSessionSecret(env = process.env) {
    const secret = env.SESSION_SECRET;
    if (typeof secret !== "string" || Buffer.byteLength(secret, "utf8") < 32) {
        throw new Error("Configuration error: SESSION_SECRET is required and must contain at least 32 bytes. Set it in Backend/.env.local, Backend/.env, or the server environment.");
    }
    return secret;
}

function sign(payload, key) {
    return crypto.createHmac("sha256", key).update(payload).digest("hex");
}

function createSessionToken(user, secret, now = Date.now()) {
    const sessionSecret = requireSessionSecret({ SESSION_SECRET: secret });
    const expires = now + SESSION_TTL_MS;
    const payload = `${user.id}.${expires}`;
    return `${payload}.${sign(payload, sessionSecret)}`;
}

function verifySessionToken(token, user, secret, now = Date.now()) {
    const sessionSecret = requireSessionSecret({ SESSION_SECRET: secret });
    const parts = String(token || "").split(".");
    if (parts.length !== 3) return false;
    const [userId, expiresText, supplied] = parts;
    const expires = Number(expiresText);
    if (!Number.isSafeInteger(Number(userId)) || Number(userId) !== Number(user?.id) || !Number.isFinite(expires) || expires < now) return false;

    const payload = `${userId}.${expiresText}`;
    const expectedSignatures = [sign(payload, sessionSecret)];
    // Existing sessions were signed with the bcrypt hash before SESSION_SECRET was introduced.
    if (typeof user?.password === "string" && user.password.length) expectedSignatures.push(sign(payload, user.password));
    const suppliedBuffer = Buffer.from(supplied, "hex");
    if (suppliedBuffer.length !== 32 || supplied.length !== 64) return false;
    return expectedSignatures.some(signature => crypto.timingSafeEqual(suppliedBuffer, Buffer.from(signature, "hex")));
}

module.exports = { SESSION_TTL_MS, requireSessionSecret, createSessionToken, verifySessionToken };
