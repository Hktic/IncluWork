import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";
import "../FeedPage/Feed.css";

const labels = {
  companyName: "Naziv kompanije",
  name: "Ime",
  surname: "Prezime",
  email: "Email",
  phoneNumber: "Broj telefona",
  location: "Lokacija",
};

type Field = keyof typeof labels;

function Profile() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") ?? "null"));
  const [currentPassword, setCurrentPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!user) return <Navigate to="/" />;

  const fields: Field[] = [
    ...(user.type === "employer" ? (["companyName"] as const) : (["name", "surname"] as const)),
    "email",
    "phoneNumber",
    "location",
  ];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    setError("");
    const form = Object.fromEntries(new FormData(e.currentTarget));

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, currentPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Zahtjev nije uspio.");
        return;
      }
      localStorage.setItem("user", JSON.stringify(data));
      setUser(data);
      setCurrentPassword("");
      setMessage("Profil je sačuvan.");
    } catch {
      setError("Greška pri povezivanju sa serverom.");
    }
  };

  return (
    <div className="feed-container">
      <h1>Moj profil</h1>
      <form onSubmit={handleSubmit}>
        {fields.map((field) => (
          <p key={field}>
            <label>
              {labels[field]}
              <br />
              <input
                name={field}
                type={field === "email" ? "email" : "text"}
                defaultValue={user[field] ?? ""}
                required
              />
            </label>
          </p>
        ))}
        <p>
          <label>
            Trenutna lozinka (za potvrdu)
            <br />
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </label>
        </p>
        {error && <p className="error">{error}</p>}
        {message && <p role="status">{message}</p>}
        <button type="submit">Sačuvaj</button>
      </form>
      <p>
        <Link to="/feed">Nazad na feed</Link>
      </p>
    </div>
  );
}

export default Profile;