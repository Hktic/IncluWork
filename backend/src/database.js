const { DatabaseSync } = require("node:sqlite");
const { hashPassword, isPasswordHash } = require("./password");
const db = new DatabaseSync("./incluwork.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phoneNumber TEXT NOT NULL,
    location TEXT NOT NULL,
    type TEXT NOT NULL,
    name TEXT,
    surname TEXT,
    companyName TEXT
  )
`);

// Dodaje kolonu "needs" u već postojeću bazu, bez brisanja korisnika
if (!db.prepare("PRAGMA table_info(users)").all().some((column) => column.name === "needs")) {
  db.exec("ALTER TABLE users ADD COLUMN needs TEXT");
}

if (!db.prepare("PRAGMA table_info(users)").all().some((column) => column.name === "about")) {
  db.exec("ALTER TABLE users ADD COLUMN about TEXT");
}

for (const [column, definition] of [
  ["accommodations", "TEXT"],
  ["publicContact", "INTEGER NOT NULL DEFAULT 0"],
  ["headline", "TEXT NOT NULL DEFAULT ''"],
  ["skills", "TEXT NOT NULL DEFAULT ''"],
  ["education", "TEXT NOT NULL DEFAULT ''"],
  ["experience", "TEXT NOT NULL DEFAULT ''"],
  ["available", "INTEGER NOT NULL DEFAULT 0"]
]) {
  if (!db.prepare("PRAGMA table_info(users)").all().some((c) => c.name === column)) {
    db.exec(`ALTER TABLE users ADD COLUMN ${column} ${definition}`);
  }
}

// Migracija prethodnih lokalnih racuna na hashirane lozinke.
const updatePassword = db.prepare("UPDATE users SET password = ? WHERE id = ?");
for (const user of db.prepare("SELECT id, password FROM users").all()) {
  if (!isPasswordHash(user.password)) updatePassword.run(hashPassword(user.password), user.id);
}

function toList(value) {
  try {
    const list = JSON.parse(value || "[]");
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}

function getAllUsers() {
  return db
    .prepare(`SELECT id, location, type, name, surname, companyName, about, accommodations,
      headline, skills, education, experience, available,
      CASE WHEN type = 'employer' THEN email END AS contactEmail,
      CASE WHEN type = 'employer' THEN phoneNumber END AS contactPhone
      FROM users`)
    .all()
    .map((user) => ({ ...user, accommodations: user.type === "employer" ? toList(user.accommodations) : [], available: Boolean(user.available) }));
}

function withList(user) {
  return user && { ...user, needs: toList(user.needs), accommodations: toList(user.accommodations), publicContact: Boolean(user.publicContact), available: Boolean(user.available) };
}

function getUserByEmail(email) {
  return withList(db.prepare("SELECT * FROM users WHERE email = ?").get(email));
}

function getUserById(id) {
  return withList(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
}

function addUser(user) {
  const isEmployer = user.type === "employer";
  const saved = {
    email: user.email,
    phoneNumber: user.phoneNumber,
    location: user.location,
    type: user.type,
    name: isEmployer ? null : user.name,
    surname: isEmployer ? null : user.surname,
    companyName: isEmployer ? user.companyName : null,
    needs: isEmployer ? [] : (user.needs ?? []),
    about: user.about ?? "",
    accommodations: isEmployer ? (user.accommodations ?? []) : [],
    publicContact: false,
    headline: "",
    skills: "",
    education: "",
    experience: "",
    available: false,
  };

  const result = db.prepare(`
    INSERT INTO users (email, password, phoneNumber, location, type, name, surname, companyName, needs, about, accommodations, publicContact)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(saved.email, hashPassword(user.password), saved.phoneNumber, saved.location, saved.type, saved.name, saved.surname, saved.companyName, JSON.stringify(saved.needs), saved.about, JSON.stringify(saved.accommodations), 0);

  return { id: Number(result.lastInsertRowid), ...saved };
}

function updateUser(id, user) {
  db.prepare(`
    UPDATE users
    SET email = ?, phoneNumber = ?, location = ?, name = ?, surname = ?, companyName = ?, needs = ?, about = ?, accommodations = ?, publicContact = ?,
        headline = ?, skills = ?, education = ?, experience = ?, available = ?
    WHERE id = ?
  `).run(user.email, user.phoneNumber, user.location, user.name, user.surname, user.companyName, JSON.stringify(user.needs), user.about, JSON.stringify(user.accommodations), user.publicContact ? 1 : 0, user.headline, user.skills, user.education, user.experience, user.available ? 1 : 0, id);
}
// Brise korisnika i njegovu profilnu sliku
function deleteUser(id) {
  db.prepare("DELETE FROM avatars WHERE userId = ?").run(id);
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

module.exports = { db, getAllUsers, getUserByEmail, getUserById, addUser, updateUser, deleteUser };