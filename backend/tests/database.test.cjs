const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { hashPassword, verifyPassword } = require("../src/password");

test("Password hashing uses different salts and verifies credentials", () => {
  const password = "Synthetic-test-password!";
  const first = hashPassword(password);
  const second = hashPassword(password);
  assert.notEqual(first, password);
  assert.notEqual(first, second);
  assert.equal(verifyPassword(password, first), true);
  assert.equal(verifyPassword("incorrect", first), false);
  assert.equal(verifyPassword(password, "invalid-hash"), false);
});

test("Fresh database: accounts, profile persistence and public privacy", () => {
  const original = process.cwd();
  const directory = mkdtempSync(join(tmpdir(), "incluwork-test-"));
  let store;
  try {
    process.chdir(directory);
    store = require("../src/database");
    assert.deepEqual(store.getAllUsers(), []);

    const common = { password: "Synthetic-test-password!", phoneNumber: "000000000", location: "Sarajevo" };
    const candidate = store.addUser({ ...common, email: "candidate@example.test", type: "employee", name: "Demo", surname: "Candidate", needs: ["Rad od kuće"] });
    const employer = store.addUser({ ...common, email: "employer@example.test", type: "employer", companyName: "Demo Company", accommodations: ["Rad od kuće"] });
    const saved = store.getUserByEmail(candidate.email);
    assert.equal(verifyPassword(common.password, saved.password), true);
    assert.notEqual(saved.password, common.password);
    assert.deepEqual(saved.needs, ["Rad od kuće"]);
    assert.equal(Object.hasOwn(candidate, "password"), false);
    assert.throws(() => store.addUser({ ...common, email: candidate.email, type: "employee", name: "Duplicate", surname: "User" }), /UNIQUE constraint failed/);

    store.updateUser(candidate.id, { ...candidate, headline: "Web Developer", skills: "React, SQL", education: "Computer Science", experience: "Demo project", available: true });
    const updated = store.getUserById(candidate.id);
    assert.equal(updated.headline, "Web Developer");
    assert.equal(updated.skills, "React, SQL");
    assert.equal(updated.available, true);
    assert.deepEqual(updated.needs, ["Rad od kuće"]);

    const publicCandidate = store.getAllUsers().find((user) => user.id === candidate.id);
    for (const key of ["password", "email", "phoneNumber", "needs"]) {
      assert.equal(Object.hasOwn(publicCandidate, key), false, `${key} must not be public`);
    }
    assert.equal(publicCandidate.contactEmail, null);
    assert.equal(publicCandidate.headline, "Web Developer");
    const publicEmployer = () => store.getAllUsers().find((user) => user.id === employer.id);
    assert.deepEqual(publicEmployer().accommodations, ["Rad od kuće"]);
    assert.equal(publicEmployer().contactEmail, null);
    store.updateUser(employer.id, { ...employer, publicContact: true });
    assert.equal(publicEmployer().contactEmail, employer.email);
    store.updateUser(employer.id, { ...employer, publicContact: false });
    assert.equal(publicEmployer().contactEmail, null);
  } finally {
    if (store) store.db.close();
    process.chdir(original);
    rmSync(directory, { recursive: true, force: true });
  }
});
