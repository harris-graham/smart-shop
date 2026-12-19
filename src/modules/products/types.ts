export type Product = {
  id: number;
  name: string;
  /** Ariary. */
  price: number;
  stock: number;
  ramGb: number;
  storageGb: number;
  imageFile: string | null;
};

export type SaleLine = { productId: number; quantity: number };

/** What a sale needs to know about a product after its stock was taken. */
export type TakenLine = {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
};
