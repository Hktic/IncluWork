import type { PublicUser } from "./FeedPageComponents.ts";
import Avatar from "../../Profile/Avatar";

interface UserCardProps {
  user: PublicUser;
}

function UserCard({ user }: UserCardProps) {
  return (
    <li className="feed-card">
            <Avatar id={user.id} name={user.type === "employer" ? (user.companyName ?? "") : `
              ${user.name} ${user.surname}`} />
      <h3>
        {user.type === "employer"
          ? user.companyName
          : `${user.name} ${user.surname}`}
      </h3>
      <p>Type: {user.type}</p>
      <p>Location: {user.location}</p>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phoneNumber}</p>
      {user.needs?.length > 0 && <p>Potrebe na poslu: {user.needs.join(", ")}</p>}
      {user.about && <p style={{ overflowWrap: "anywhere" }}>O meni: {user.about}</p>}
    </li>
  );
}

export default UserCard;