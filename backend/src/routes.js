const express = require("express");
const db = require("./database");
const router = express.Router();

// GET /api/users
router.get("/users", (req, res) => {
  res.json(db.getAllUsers());
});

// POST /api/register
router.post("/register", (req, res) => {
  const { email, password, phoneNumber, location, type, name, surname, companyName } =
    req.body;

  if (!email?.trim() || !password?.trim() || !phoneNumber?.trim() || !location?.trim()) {
    return res.status(400).json({ error: "Sva obavezna polja moraju biti popunjena." });
  }

  if (type !== "employer" && type !== "employee") {
    return res.status(400).json({ error: "Neispravan tip korisnika." });
  }

  if (type === "employer" && !companyName?.trim()) {
    return res.status(400).json({ error: "Naziv kompanije je obavezan za poslodavca." });
  }

  if (type === "employee" && (!name?.trim() || !surname?.trim())) {
    return res.status(400).json({ error: "Ime i prezime su obavezni za zaposlenika." });
  }

  try {
    const user = db.addUser({
      email: email.trim(),
      password,
      phoneNumber: phoneNumber.trim(),
      location: location.trim(),
      type,
      name: name?.trim(),
      surname: surname?.trim(),
      companyName: companyName?.trim(),
    });
    res.status(201).json(user);
  } catch (error) {
    if (error.message.includes("UNIQUE constraint failed")) {
      return res.status(400).json({ error: "Email je već registrovan." });
    }
    res.status(400).json({ error: error.message });
  }
});

// POST /api/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Email i lozinka su obavezni." });
  }

  const user = db.getUserByEmail(email.trim());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Pogrešan email ili lozinka." });
  }

  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

module.exports = router;