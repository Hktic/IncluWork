const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");
const format = /^scrypt-v1\$[a-f0-9]{32}\$[a-f0-9]{128}$/;
function isPasswordHash(value) {
  return typeof value === "string" && format.test(value);
}
function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt-v1$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}
function verifyPassword(password, stored) {
  if (typeof password !== "string" || !isPasswordHash(stored)) return false;
  const [, salt, hash] = stored.split("$");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}
module.exports = { hashPassword, verifyPassword, isPasswordHash };
