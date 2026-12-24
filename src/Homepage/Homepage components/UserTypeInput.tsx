import type { ChangeEvent } from "react";

export type UserType = "employee" | "employer";

interface UserTypeInputProps {
  value: UserType;
  onChange: (value: UserType) => void;
}

function UserTypeInput({ value, onChange }: UserTypeInputProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value as UserType);
  };

  return (
    <div>
      <label>
        <input
          type="radio"
          name="userType"
          value="employee"
          checked={value === "employee"}
          onChange={handleChange}
        />
        Radnik
      </label>

      <label>
        <input
          type="radio"
          name="userType"
          value="employer"
          checked={value === "employer"}
          onChange={handleChange}
        />
        Poslodavac
      </label>
    </div>
  );
}

export default UserTypeInput;