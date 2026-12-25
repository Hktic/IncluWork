export type UserTypeFilter = "all" | "employer" | "employee";

export interface PublicUser {
  id: number;
  email: string;
  phoneNumber: string;
  location: string;
  type: "employer" | "employee";
  name: string | null;
  surname: string | null;
  companyName: string | null;
  needs: string[];
  about: string | null;
}