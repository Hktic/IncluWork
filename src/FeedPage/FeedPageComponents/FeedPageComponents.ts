export type UserTypeFilter = "all" | "employer" | "employee";

export interface PublicUser {
  id: number;
  contactEmail: string | null;
  contactPhone: string | null;
  location: string;
  type: "employer" | "employee";
  name: string | null;
  surname: string | null;
  companyName: string | null;
  accommodations: string[];
  about: string | null;
  headline: string;
  skills: string;
  education: string;
  experience: string;
  available: boolean;
}