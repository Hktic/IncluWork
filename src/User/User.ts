export type UserType = "employer" | "employee";

interface BaseUserInput {
  email: string;
  password: string;
  phoneNumber: string;
  location: string;
}

export type UserInput =
  | (BaseUserInput & {
      type: "employer";
      companyName: string;
      name?: never;
      surname?: never;
    })
  | (BaseUserInput & {
      type: "employee";
      companyName?: never;
      name: string;
      surname: string;
    });

export class User {
  readonly id: number;
  email: string;
  password: string;
  phoneNumber: string;
  location: string;
  type: UserType;
  name?: string;
  surname?: string;
  companyName?: string;
  private static counter = 1;

  constructor(input: UserInput) {
    
    if (
      !input.email.trim() ||
      !input.password.trim() ||
      !input.phoneNumber.trim() ||
      !input.location.trim()
    ) {
      throw new Error("All required fields must be filled");
    }
    
    if (input.type === "employer" && !input.companyName) {
      throw new Error("companyName is required for employer");
    }
    
    if (input.type === "employee" && (!input.name || !input.surname)) {
      throw new Error("name and surname are required for employee");
    }

    this.id = User.counter++;
    this.email = input.email;
    this.password = input.password;
    this.phoneNumber = input.phoneNumber;
    this.location = input.location;
    this.type = input.type;
    this.name = input.name;
    this.surname = input.surname;
    this.companyName = input.companyName;
  }
}