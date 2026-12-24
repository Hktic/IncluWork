import type { PublicUser } from "./FeedPageComponents.ts";

interface UserCardProps {
  user: PublicUser;
}

function UserCard({ user }: UserCardProps) {
  return (
    <li className="feed-card">
      <h3>
        {user.type === "employer"
          ? user.companyName
          : `${user.name} ${user.surname}`}
      </h3>
      <p>Type: {user.type}</p>
      <p>Location: {user.location}</p>
      <p>Email: {user.email}</p>
      <p>Phone: {user.phoneNumber}</p>
    </li>
  );
}

export default UserCard;