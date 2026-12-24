function getUserById(id) {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id);
}

function updateUser(id, user) {
  db.prepare(`
    UPDATE users
    SET email = ?, phoneNumber = ?, location = ?, name = ?, surname = ?, companyName = ?
    WHERE id = ?
  `).run(user.email, user.phoneNumber, user.location, user.name, user.surname, user.companyName, id);
}

module.exports = { db, getAllUsers, getUserByEmail, getUserById, addUser, updateUser };