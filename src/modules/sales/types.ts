export type SaleSummary = {
  id: number;
  createdAt: Date;
  customerName: string;
  employeeName: string;
  itemCount: number;
  total: number;
};

export type InvoiceItem = {
  productName: string;
  unitPrice: number;
  quantity: number;
};

export type Invoice = {
  id: number;
  createdAt: Date;
  customerName: string;
  customerPhone: string;
  employeeId: string;
  employeeName: string;
  total: number;
  items: InvoiceItem[];
};
