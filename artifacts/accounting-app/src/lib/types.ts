export type Category =
  | "food"
  | "rent"
  | "shopping"
  | "salary"
  | "car"
  | "other";

export type Currency = "CAD" | "USD" | "IRR";

export type Transaction = {
  id: string;
  name: string;
  income: number;
  expense: number;
  profit: number;
  date: string;
  description: string;
  category: Category;
  currency: Currency;
  receiptUrl?: string;
  dueDate?: string;
  isPaid?: boolean;
};

export type LedgerFile = {
  id: string;
  name: string;
  transactions: Transaction[];
};

export type Folder = {
  id: string;
  name: string;
  files: LedgerFile[];
};
