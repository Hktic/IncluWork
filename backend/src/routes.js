const express = require("express");
const db = require("./database");
const { verifyPassword } = require("./password");
const router = express.Router();

function cleanNeeds(needs) {
  if (!Array.isArray(needs)) return [];
  return needs
    .filter((need) => typeof need === "string" && need.trim())
    .map((need) => need.trim().slice(0, 100))
    .slice(0, 10);
}

// Ogranicava javna profesionalna polja na tekst odgovarajuce duzine.
function cleanText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
// Provjera emaila i telefona; vraca poruku o gresci ili null
function contactError(email, phoneNumber) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Unesite ispravnu email adresu.";
  }
  const digits = phoneNumber.replace(/\D/g, "").length;
  if (!/^\+?[0-9\s/-]+$/.test(phoneNumber) || digits < 6 || digits > 15) {
    return "Unesite ispravan broj telefona.";
  }
  return null;
}
// GET /api/users
router.get("/users", (req, res) => {
  res.json(db.getAllUsers());
});

// POST /api/register
router.post("/register", (req, res) => {
  const { email, password, phoneNumber, location, type, name, surname, companyName, needs } =
    req.body;

  if (!email?.trim() || !password?.trim() || !phoneNumber?.trim() || !location?.trim()) {
    return res.status(400).json({ error: "Sva obavezna polja moraju biti popunjena." });
  }
  
  const invalid = contactError(email.trim(), phoneNumber.trim());
  if (invalid) {
    return res.status(400).json({ error: invalid });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: "Lozinka mora imati najmanje 8 znakova." });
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
      needs: cleanNeeds(needs),
      accommodations: cleanNeeds(req.body.accommodations),
      about: String(req.body.about ?? "").trim().slice(0, 200),
    });
    res.status(201).json(user);
  } catch (error) {
    if (error.message.includes("UNIQUE constraint failed")) {
      return res.status(400).json({ error: "Email je već registrovan." });
    }
    res.status(400).json({ error: "Registracija nije uspjela." });
  }
});

// POST /api/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Email i lozinka su obavezni." });
  }

  const user = db.getUserByEmail(email.trim());
  if (!user || !verifyPassword(password, user.password)) {
    return res.status(401).json({ error: "Pogrešan email ili lozinka." });
  }

  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

// PUT /api/users/:id
router.put("/users/:id", (req, res) => {
  const user = db.getUserById(Number(req.params.id));
  const { currentPassword, email, phoneNumber, location, name, surname, companyName } =
    req.body;

  if (!user || !verifyPassword(currentPassword, user.password)) {
    return res.status(401).json({ error: "Pogrešna lozinka." });
  }

  const isEmployer = user.type === "employer";
  const updated = {
    email: email?.trim(),
    phoneNumber: phoneNumber?.trim(),
    location: location?.trim(),
    name: isEmployer ? null : name?.trim(),
    surname: isEmployer ? null : surname?.trim(),
    companyName: isEmployer ? companyName?.trim() : null,
    needs: isEmployer ? [] : cleanNeeds(req.body.needs ?? user.needs),
    about: String(req.body.about ?? user.about ?? "").trim().slice(0, 200),
    accommodations: isEmployer ? cleanNeeds(req.body.accommodations ?? user.accommodations) : [],
    publicContact: isEmployer && (req.body.publicContact === undefined ? user.publicContact : req.body.publicContact === true),
    headline: cleanText(req.body.headline ?? user.headline, 100),
    skills: isEmployer ? "" : cleanText(req.body.skills ?? user.skills, 250),
    education: isEmployer ? "" : cleanText(req.body.education ?? user.education, 200),
    experience: isEmployer ? "" : cleanText(req.body.experience ?? user.experience, 300),
    available: req.body.available === undefined ? user.available : req.body.available === true,
  };

  const required = isEmployer ? ["companyName"] : ["name", "surname"];
  if (["email", "phoneNumber", "location", ...required].some((key) => !updated[key])) {
    return res.status(400).json({ error: "Sva polja moraju biti popunjena." });
  }
     const invalid = contactError(updated.email, updated.phoneNumber);
  if (invalid) {
    return res.status(400).json({ error: invalid });
  }

  try {
    db.updateUser(user.id, updated);
  } catch (error) {
    if (error.message.includes("UNIQUE constraint failed")) {
      return res.status(400).json({ error: "Email je već registrovan." });
    }
    throw error;
  }

  res.json({ id: user.id, type: user.type, ...updated });
});
// DELETE /api/users/:id - brise racun uz potvrdu lozinkom
router.delete("/users/:id", (req, res) => {
  const user = db.getUserById(Number(req.params.id));
  if (!user || !verifyPassword(req.body?.password, user.password)) {
    return res.status(401).json({ error: "Pogrešna lozinka." });
  }
  db.deleteUser(user.id);
  res.json({ ok: true });
});

module.exports = router;