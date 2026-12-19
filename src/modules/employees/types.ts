export type Employee = {
  id: string;
  name: string;
  username: string;
  phone: string;
  address: string;
  role: "admin" | "employee";
  /** Number of items this employee has sold. */
  sold: number;
};
