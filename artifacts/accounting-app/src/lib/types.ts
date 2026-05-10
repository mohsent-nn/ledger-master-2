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

export type ExchangeTransactionType = 'buy' | 'sell';
export type ExchangePaymentStatus = 'paid' | 'unpaid';
export type ExchangeCurrency = 'USD' | 'EUR' | 'AED' | 'GBP' | 'CAD' | 'TRY';

export type ExchangeTransaction = {
  id: string;
  date: string;
  customerName: string;
  type: ExchangeTransactionType;
  currency: ExchangeCurrency;
  amount: number;
  rate: number;
  totalIRR: number;
  paymentStatus: ExchangePaymentStatus;
  description: string;
};
