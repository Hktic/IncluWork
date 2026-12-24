import { useEffect, useState } from "react";
import type { PublicUser, UserTypeFilter } from "./FeedPageComponents/FeedPageComponents.ts";
import FeedFilters from "./FeedPageComponents/FeedFilters";
import UserCard from "./FeedPageComponents/UserCard";
import "./Feed.css";
import { Link } from "react-router";

function Feed() {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [typeFilter, setTypeFilter] = useState<UserTypeFilter>("all");
  const [locationFilter, setLocationFilter] = useState("all");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: PublicUser[] = await res.json();
        setUsers(data);
      } catch {
        setError("Failed to load users.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const locations = Array.from(new Set(users.map((u) => u.location)));

  const filteredUsers = users.filter((user) => {
    const matchesType = typeFilter === "all" || user.type === typeFilter;
    const matchesLocation =
      locationFilter === "all" || user.location === locationFilter;
    return matchesType && matchesLocation;
  });

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="feed-container">
      <h1>Feed</h1>
{localStorage.getItem("user") && <p><Link to="/profile">Uredi profil</Link></p>}
      <FeedFilters
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        locationFilter={locationFilter}
        onLocationChange={setLocationFilter}
        locations={locations}
      />

      {filteredUsers.length === 0 ? (
        <p>No users match these filters.</p>
      ) : (
        <ul className="feed-list">
          {filteredUsers.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default Feed;