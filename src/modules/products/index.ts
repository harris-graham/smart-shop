// Public server-side API of the products module.
export { getProduct, listProducts, takeStock } from "./service";
export type { Product, SaleLine, TakenLine } from "./types";
