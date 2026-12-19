export type ShopProduct = {
  id: number;
  name: string;
  price: number;
  stock: number;
  ramGb: number;
  storageGb: number;
  imageFile: string | null;
};

export type ShopCustomer = { id: number; name: string };
