// Local demonstration only. No real personal information.
// Run with npm run seed from backend/.
const { join } = require("node:path");
process.chdir(join(__dirname, ".."));
const store = require("./database");
const { verifyPassword } = require("./password");

const password = "IncluWork";
const W = "Pristup za invalidska kolica";
const R = "Rad od kuće";
const S = "Podrška za čitač ekrana";
const P = "Pisana komunikacija";
const Z = "Znakovni jezik";
const F = "Fleksibilno radno vrijeme";
const U = "Pisana uputstva korak po korak";

const candidates = [
  ["Amar", "Demo", "Sarajevo", "Junior web developer", "React, TypeScript, SQL, Git", "Studij računarstva", "Studentske web aplikacije", [R, F]],
  ["Lejla", "Demo", "Mostar", "Grafička dizajnerica", "Figma, ilustracija, vizuelni identitet", "Studij dizajna", "Dizajn digitalnih materijala", [W, F]],
  ["Adnan", "Demo", "Tuzla", "Računovođa", "Excel, knjigovodstvo, analitika", "Ekonomski fakultet", "Evidencija poslovnih troškova", [S, U]],
  ["Sara", "Demo", "Sarajevo", "Administrativna saradnica", "Organizacija, dokumentacija, Excel", "Poslovna administracija", "Podrška uredskim poslovima", [P, Z]],
  ["Emir", "Demo", "Zenica", "Prevodilac", "Engleski, njemački, lektura", "Studij jezika", "Prevođenje dokumenata", [R, P]],
  ["Nina", "Demo", "Banja Luka", "QA testerica", "Testiranje, SQL, izvještaji o greškama", "Informacijske tehnologije", "Testiranje web aplikacija", [U, F]],
  ["Haris", "Demo", "Travnik", "Digitalni marketing", "SEO, pisanje sadržaja, analitika", "Studij marketinga", "Priprema kampanja", [W]],
  ["Mia", "Demo", "Bihać", "Korisnička podrška", "Komunikacija, CRM, dokumentacija", "Srednja stručna škola", "Podrška korisnicima", []],
];
const employers = [
  ["Demo Tech", "Sarajevo", "Razvoj softvera", "Razvijamo web aplikacije i podržavamo fleksibilne načine rada.", [R, F, S, U]],
  ["Demo Design", "Mostar", "Grafički dizajn", "Kreativni studio za digitalne projekte.", [W, P, F]],
  ["Demo Finance", "Tuzla", "Računovodstvo", "Pružamo usluge knjigovodstva i poslovnog savjetovanja.", [S, U, P]],
  ["Demo Office", "Sarajevo", "Poslovne usluge", "Administrativna podrška malim preduzećima.", [W, P, Z]],
  ["Demo Languages", "Zenica", "Prevođenje i edukacija", "Tim za prevođenje, lekturu i edukativne sadržaje.", [R, P]],
  ["Demo Quality", "Banja Luka", "Testiranje softvera", "Razvoj i testiranje digitalnih proizvoda.", []],
];

function seed() {
  const required = ["addUser", "updateUser", "getUserByEmail", "getUserById"];
  if (required.some((name) => typeof store[name] !== "function") || !store.db) {
    throw new Error("Unexpected database interface. No demo records inserted.");
  }
  let created = 0;
  let skipped = 0;
  const common = { password, phoneNumber: "000000000", publicContact: false };

  function insert(account, professional) {
    if (store.getUserByEmail(account.email)) {
      skipped++;
      return;
    }
    const user = store.addUser({ ...common, needs: [], accommodations: [], ...account });
    store.updateUser(user.id, { ...user, ...professional });
    const saved = store.getUserById(user.id);
    if (!saved || saved.headline !== professional.headline || !verifyPassword(password, saved.password)) {
      throw new Error("Demo profile could not be saved or verified.");
    }
    created++;
  }

  store.db.exec("BEGIN IMMEDIATE");
  try {
    candidates.forEach(([name, surname, location, headline, skills, education, experience, needs], i) => {
      insert({ email: `candidate${i + 1}@incluwork.example`, type: "employee", name, surname, location, needs,
        about: "Izmišljeni profil za demonstraciju IncluWorka." },
      { headline, skills, education, experience, available: i !== 7, publicContact: false });
    });
    employers.forEach(([companyName, location, headline, about, accommodations], i) => {
      insert({ email: `employer${i + 1}@incluwork.example`, type: "employer", companyName, location, accommodations,
        about: `Demo kompanija. ${about}` },
      { headline, skills: "", education: "", experience: "", available: i !== 5, publicContact: false });
    });
    store.db.exec("COMMIT");
  } catch (error) {
    store.db.exec("ROLLBACK");
    throw error;
  }
  console.log(`Demo accounts created: ${created}; existing accounts skipped: ${skipped}`);
  console.log("Candidate: candidate1@incluwork.example");
  console.log("Employer: employer1@incluwork.example");
  console.log(`Initial demo password: ${password}`);
  console.log("Local demo only. Existing accounts are not overwritten. Never deploy demo credentials.");
}

try {
  seed();
} catch (error) {
  console.error("Demo seed failed:", error.message);
  process.exitCode = 1;
} finally {
  store.db?.close();
}
