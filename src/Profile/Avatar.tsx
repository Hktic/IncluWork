import { useState } from "react";

interface AvatarProps {
  id: number;
  name: string;
}

const circle = { width: 96, height: 96, borderRadius: "50%", margin: "0 auto 0.5rem" };

function Avatar({ id, name }: AvatarProps) {
  const [missing, setMissing] = useState(false);

  if (missing) {
    const initials = name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
    return (
      <div aria-hidden="true" style={{ ...circle, background: "#003d82", color: "#fff", display: "grid", placeItems: "center", fontSize: "2rem" }}>
        {initials}
      </div>
    );
  }

  return (
    <img
      src={`/api/users/${id}/avatar`}
      alt={`Profilna slika: ${name}`}
      onError={() => setMissing(true)}
      style={{ ...circle, display: "block", objectFit: "cover" }}
    />
  );
}

export default Avatar;