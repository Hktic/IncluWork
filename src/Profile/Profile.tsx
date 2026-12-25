import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router";
import LocationInput from "../Homepage/Homepage components/LocationInput";
import NeedsInput from "../Homepage/Homepage components/NeedsInput";
import AvatarUpload from "./AvatarUpload";
import "../FeedPage/Feed.css";

const labels = {
  companyName: "Naziv kompanije",
  name: "Ime",
  surname: "Prezime",
  email: "Email",
  phoneNumber: "Broj telefona",
};

type Field = keyof typeof labels;

function Profile() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") ?? "null"));
  const [location, setLocation] = useState<string>(user?.location ?? "");
  const [needs, setNeeds] = useState<string[]>(user?.needs ?? []);
  const [about, setAbout] = useState<string>(user?.about ?? "");
  const [avatar, setAvatar] = useState<Blob | null>(null);
  const [version, setVersion] = useState(0);
  const [currentPassword, setCurrentPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!user) return <Navigate to="/" />;

  const fields: Field[] = [
    ...(user.type === "employer" ? (["companyName"] as const) : (["name", "surname"] as const)),
    "email",
    "phoneNumber",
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
        body: JSON.stringify({ ...form, location, needs, about, currentPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Zahtjev nije uspio.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      setUser(data);

      if (avatar) {
        const upload = await fetch(`/api/users/${user.id}/avatar`, {
          method: "PUT",
          headers: { "Content-Type": avatar.type, "X-Password": encodeURIComponent(currentPassword) },
          body: avatar,
        });
        if (!upload.ok) {
          setError("Podaci su sačuvani, ali slika nije.");
          return;
        }
        setAvatar(null);
        setVersion((v) => v + 1);
      }

      setCurrentPassword("");
      setMessage("Profil je sačuvan.");
    } catch {
      setError("Greška pri povezivanju sa serverom.");
    }
  };

  return (
    <div className="feed-container">
      <h1>Moj profil</h1>

      <AvatarUpload
        key={version}
        id={user.id}
        name={user.type === "employer" ? user.companyName : `${user.name} ${user.surname}`}
        onSelect={setAvatar}
      />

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
            Lokacija
            <br />
            <LocationInput value={location} onChange={setLocation} />
          </label>
        </p>

        {user.type === "employee" && (
          <>
            <NeedsInput value={needs} onChange={setNeeds} />
            <p>
              <label>
                O meni (neobavezno, vidljivo svima)
                <textarea
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  maxLength={200}
                  rows={4}
                  style={{ display: "block", width: "100%" }}
                />
              </label>
              {about.length}/200
            </p>
          </>
        )}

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