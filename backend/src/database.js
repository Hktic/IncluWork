const { DatabaseSync } = require("node:sqlite");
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

const toList = (needs) => JSON.parse(needs || "[]");

function getAllUsers() {
  return db
    .prepare("SELECT id, email, phoneNumber, location, type, name, surname, companyName, needs, about FROM users")
    .all()
    .map((user) => ({ ...user, needs: toList(user.needs) }));
}

function withList(user) {
  return user && { ...user, needs: toList(user.needs) };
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
    about: isEmployer ? null : (user.about ?? ""),
  };

  const result = db.prepare(`
    INSERT INTO users (email, password, phoneNumber, location, type, name, surname, companyName, needs, about)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(saved.email, user.password, saved.phoneNumber, saved.location, saved.type, saved.name, saved.surname, saved.companyName, JSON.stringify(saved.needs), saved.about);

  return { id: Number(result.lastInsertRowid), ...saved };
}

function updateUser(id, user) {
  db.prepare(`
    UPDATE users
    SET email = ?, phoneNumber = ?, location = ?, name = ?, surname = ?, companyName = ?, needs = ?, about = ?
    WHERE id = ?
  `).run(user.email, user.phoneNumber, user.location, user.name, user.surname, user.companyName, JSON.stringify(user.needs), user.about, id);
}
module.exports = { db, getAllUsers, getUserByEmail, getUserById, addUser, updateUser };