import { useState } from "react";
import type { PublicUser } from "./FeedPageComponents.ts";
import Avatar from "../../Profile/Avatar";

interface UserCardProps {
  user: PublicUser;
  candidateNeeds: string[];
}

function UserCard({ user, candidateNeeds }: UserCardProps) {
  const [copyStatus, setCopyStatus] = useState("");
  const offered = user.accommodations ?? [];
  const skills = (user.skills ?? "").split(",").map((skill) => skill.trim()).filter(Boolean);

  async function copyEmail() {
    if (!user.contactEmail) return;
    try {
      await navigator.clipboard.writeText(user.contactEmail);
      setCopyStatus("Email je kopiran.");
    } catch {
      setCopyStatus("Označite i ručno kopirajte prikazanu email adresu.");
    }
  }
  const matched = candidateNeeds.filter((need) => offered.some((item) => item.toLowerCase() === need.toLowerCase()));
  return (
    <li className="feed-card">
            <Avatar id={user.id} name={user.type === "employer" ? (user.companyName ?? "") : 
              `${user.name} ${user.surname}`} />
      <h3>
        {user.type === "employer"
          ? user.companyName
          : `${user.name} ${user.surname}`}
      </h3>
      <p>{user.type === "employer" ? "Poslodavac" : "Radnik"} · {user.location}</p>
      {user.headline && <p className="professional-headline">{user.headline}</p>}
      {user.available && <p className="availability-status">{user.type === "employer" ? "Aktivno zapošljava" : "Aktivno traži posao"}</p>}
      {user.about && <p style={{ overflowWrap: "anywhere" }}>{user.about}</p>}
      {user.type === "employee" && (
        <>
          {skills.length > 0 && (
            <>
              <h4>Vještine</h4>
              <ul className="skill-list">{skills.map((skill, i) => <li key={i}>{skill}</li>)}</ul>
            </>
          )}
          {user.education && <><h4>Obrazovanje</h4><p>{user.education}</p></>}
          {user.experience && <><h4>Radno iskustvo</h4><p>{user.experience}</p></>}
        </>
      )}
      {user.type === "employer" && (
        <>
          <h4>Dostupne prilagodbe</h4>
          <small className="accommodation-note">Prema navodima poslodavca</small>
          {offered.length ? (
            <ul className="accommodation-list">{offered.map((item, i) => <li key={i}>{item}</li>)}</ul>
          ) : <p>Prilagodbe nisu navedene.</p>}
          {candidateNeeds.length > 0 && (
            <p className="match-summary">Navedeno {matched.length} od {candidateNeeds.length} vaših potreba.</p>
          )}
          {user.contactEmail && (
            <div className="business-contact">
              <h4>Poslovni kontakt</h4>
              <p>{user.contactEmail}</p>
              <p>Telefon: {user.contactPhone}</p>
              <button type="button" onClick={copyEmail}>Kopiraj email adresu</button>
              <p role="status" className="copy-status">{copyStatus}</p>
            </div>
          )}
        </>
      )}
    </li>
  );
}

export default UserCard;