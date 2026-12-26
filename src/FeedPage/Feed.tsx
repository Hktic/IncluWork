
import { useEffect, useState } from "react";
import type {
  PublicUser,
  UserTypeFilter,
} from "./FeedPageComponents/FeedPageComponents.ts";

import FeedFilters from "./FeedPageComponents/FeedFilters";
import UserCard from "./FeedPageComponents/UserCard";
import { Link, useNavigate } from "react-router";
import "./Feed.css";

function Feed() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [typeFilter, setTypeFilter] =
    useState<UserTypeFilter>("all");

  const [locationFilter, setLocationFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [matchingOnly, setMatchingOnly] = useState(false);

  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") ?? "null");
  const isLoggedIn = Boolean(currentUser);
  const candidateNeeds: string[] = currentUser?.type === "employee" && Array.isArray(currentUser.needs)
    ? currentUser.needs.filter((item: unknown) => typeof item === "string") : [];

  function handleLogout() {
    localStorage.removeItem("user");
    navigate("/");
  }

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data: PublicUser[] = await res.json();
        setUsers(data);
      } catch {
        setError("Nije moguće učitati korisnike.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const locations = Array.from(
    new Set(users.map((u) => u.location))
  ).sort();

  const filteredUsers = users.filter((user) => {
    const matchesType =
      typeFilter === "all" || user.type === typeFilter;

    const matchesLocation =
      locationFilter === "all" ||
      user.location === locationFilter;

    const fullName =
      user.type === "employer"
        ? user.companyName ?? ""
        : `${user.name ?? ""} ${user.surname ?? ""}`;

    const searchableText = [fullName, user.headline, user.skills, user.education, user.experience]
      .filter(Boolean).join(" ").toLocaleLowerCase("bs");
    const matchesSearch = searchQuery.trim().toLocaleLowerCase("bs")
      .split(/\s+/).every((word) => searchableText.includes(word));

    const matchesNeeds = !matchingOnly || (
      user.type === "employer" && candidateNeeds.every((need) =>
        (user.accommodations ?? []).some((item) => item.toLowerCase() === need.toLowerCase())
      )
    );
    return matchesType && matchesLocation && matchesSearch && matchesNeeds;
  });

  return (
    <main className="feed-container community-page">

      <nav className="feed-navigation" aria-label="Glavna navigacija">
        <Link className="site-brand" to="/">Inclu<span>Work</span></Link>
        <Link to="/about">O nama</Link>
        <Link to="/support">Podrška</Link>

        {isLoggedIn ? (
          <>
            <Link to="/profile">Moj profil</Link>
            <button type="button" onClick={handleLogout}>
              Odjavi se
            </button>
          </>
        ) : (
          <Link to="/">Prijavi se / Registruj se</Link>
        )}
      </nav>

      <h1>IncluWork zajednica</h1>

      <p>
        Povežite se s kandidatima i inkluzivnim poslodavcima.
      </p>

      <FeedFilters
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        locationFilter={locationFilter}
        onLocationChange={setLocationFilter}
        locations={locations}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {candidateNeeds.length > 0 && (
        <label className="matching-filter">
          <input type="checkbox" checked={matchingOnly} onChange={(e) => {
            setMatchingOnly(e.target.checked);
            if (e.target.checked) setTypeFilter("employer");
          }} />
          Samo poslodavci koji navode sve moje potrebne prilagodbe
        </label>
      )}

      {loading ? (
        <p role="status">Učitavanje korisnika...</p>
      ) : error ? (
        <p className="error" role="alert">{error}</p>
      ) : (
        <>
          <p role="status">
            Prikazano korisnika: {filteredUsers.length}
          </p>

          {filteredUsers.length === 0 ? (
            <p>Nema korisnika koji odgovaraju pretrazi.</p>
          ) : (
            <ul className="feed-list">
              {filteredUsers.map((user) => (
                <UserCard key={user.id} user={user} candidateNeeds={candidateNeeds} />
              ))}
            </ul>
          )}
        </>
      )}

    </main>
  );
}

export default Feed;
