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
    .prepare(
      "SELECT id, email, phoneNumber, location, type, name, surname, companyName FROM users"
    )
    .all();
}

function getUserByEmail(email) {
  return db.prepare("SELECT * FROM users WHERE email = ?").get(email);
}

function addUser(user) {
  const stmt = db.prepare(`
    INSERT INTO users (email, password, phoneNumber, location, type, name, surname, companyName)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    user.email,
    user.password,
    user.phoneNumber,
    user.location,
    user.type,
    user.type === "employee" ? user.name : null,
    user.type === "employee" ? user.surname : null,
    user.type === "employer" ? user.companyName : null
  );

  return {
    id: result.lastInsertRowid,
    email: user.email,
    phoneNumber: user.phoneNumber,
    location: user.location,
    type: user.type,
    name: user.type === "employee" ? user.name : undefined,
    surname: user.type === "employee" ? user.surname : undefined,
    companyName: user.type === "employer" ? user.companyName : undefined,
  };
}

module.exports = { db, getAllUsers, getUserByEmail, addUser };