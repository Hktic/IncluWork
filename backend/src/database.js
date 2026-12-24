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

function getAllUsers() {
  return db
    .prepare("SELECT id, email, phoneNumber, location, type, name, surname, companyName FROM users")
    .all();
}

function getUserByEmail(email) {
  return db.prepare("SELECT * FROM users WHERE email = ?").get(email);
}

function getUserById(id) {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id);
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
  };

  const result = db.prepare(`
    INSERT INTO users (email, password, phoneNumber, location, type, name, surname, companyName)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(saved.email, user.password, saved.phoneNumber, saved.location, saved.type, saved.name, saved.surname, saved.companyName);

  return { id: result.lastInsertRowid, ...saved };
}

function updateUser(id, user) {
  db.prepare(`
    UPDATE users
    SET email = ?, phoneNumber = ?, location = ?, name = ?, surname = ?, companyName = ?
    WHERE id = ?
  `).run(user.email, user.phoneNumber, user.location, user.name, user.surname, user.companyName, id);
}

module.exports = { db, getAllUsers, getUserByEmail, getUserById, addUser, updateUser };