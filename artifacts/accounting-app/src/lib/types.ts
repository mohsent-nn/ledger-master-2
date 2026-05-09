export type Transaction = {
  id: string;
  name: string;
  income: number;
  expense: number;
  profit: number;
  date: string;
  description: string;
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
