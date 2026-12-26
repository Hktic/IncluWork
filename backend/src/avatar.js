const express = require("express");
const { db, getUserById } = require("./database");
const { verifyPassword } = require("./password");
const router = express.Router();

db.exec("CREATE TABLE IF NOT EXISTS avatars (userId INTEGER PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL)");

// Provjerava stvarni sadržaj fajla, a ne samo njegov naziv
function imageType(buffer) {
  if (buffer.subarray(0, 3).toString("hex") === "ffd8ff") return "image/jpeg";
  if (buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "image/png";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

router.get("/users/:id/avatar", (req, res) => {
  const avatar = db.prepare("SELECT type, data FROM avatars WHERE userId = ?").get(Number(req.params.id));
  if (!avatar) return res.status(404).end();
  res.set({ "Content-Type": avatar.type, "Cache-Control": "no-store" });
  res.send(Buffer.from(avatar.data));
});

router.put("/users/:id/avatar", express.raw({ type: "image/*", limit: "2mb" }), (req, res) => {
  const user = getUserById(Number(req.params.id));
  let password;
  try { password = decodeURIComponent(req.get("X-Password") ?? ""); } catch { password = ""; }
  if (!user || !verifyPassword(password, user.password)) {
    return res.status(401).json({ error: "Pogrešna lozinka." });
  }

  const type = Buffer.isBuffer(req.body) && imageType(req.body);
  if (!type) return res.status(400).json({ error: "Dozvoljene su samo JPG, PNG i WEBP slike." });

  db.prepare("INSERT OR REPLACE INTO avatars (userId, type, data) VALUES (?, ?, ?)").run(user.id, type, req.body);
  res.json({ ok: true });
});

module.exports = router;