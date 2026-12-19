export type Customer = {
  id: number;
  name: string;
  phone: string;
  address: string;
  /** Number of items this customer has bought so far. */
  purchased: number;
};
