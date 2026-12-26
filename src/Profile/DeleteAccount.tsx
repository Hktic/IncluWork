import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";

function DeleteAccount({ id }: { id: number }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleDelete = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!window.confirm("Jesi li siguran? Brisanje se ne može poništiti.")) return;

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Zahtjev nije uspio.");
        return;
      }
      localStorage.removeItem("user");
      navigate("/");
    } catch {
      setError("Greška pri povezivanju sa serverom.");
    }
  };

  return (
    <details style={{ maxWidth: 420, margin: "1.5rem auto", padding: "0.75rem 1.25rem", background: "#fff", border: "1px solid #e4b4bd", borderRadius: 12, textAlign: "left" }}>
      <summary style={{ cursor: "pointer", color: "#a11930", fontWeight: 700, textAlign: "center" }}>
        Brisanje računa
      </summary>
      <form onSubmit={handleDelete}>
        <p>Profil i slika bit će trajno obrisani.</p>
        <p>
          <label>
            Lozinka
            <br />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: "100%" }} />
          </label>
        </p>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" style={{ width: "100%", background: "#a11930", borderColor: "#a11930" }}>
          Obriši račun
        </button>
      </form>
    </details>
  );
}

export default DeleteAccount;