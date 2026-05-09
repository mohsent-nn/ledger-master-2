import { createContext, useContext, useState, useEffect } from "react";

export type Lang = "en" | "fa";

export type Translations = {
  appName: string;
  langToggleLabel: string;

  newFolder: string;
  folderNamePlaceholder: string;
  add: string;
  addFile: string;
  rename: string;
  deleteFolder: string;
  fileNamePlaceholder: string;
  noFoldersYet: string;
  noFoldersHint: string;

  deleteFolderTitle: (name: string) => string;
  deleteFolderDesc: string;
  deleteFileTitle: (name: string) => string;
  deleteFileDesc: string;
  deleteTransactionTitle: string;
  deleteTransactionDesc: (name: string) => string;
  cancel: string;
  delete: string;

  addTransaction: string;
  transactions: (n: number) => string;
  noTransactionsYet: string;
  noTransactionsHint: string;

  colName: string;
  colIncome: string;
  colExpense: string;
  colProfit: string;
  colDate: string;
  colDescription: string;
  colActions: string;

  totalIncome: string;
  totalExpense: string;
  totalProfit: string;

  editTransaction: string;
  saveChanges: string;

  labelName: string;
  labelIncome: string;
  labelExpense: string;
  labelDate: string;
  labelDescription: string;
  labelProfitAuto: string;
  optional: string;

  placeholderName: string;
  placeholderNotes: string;

  nameRequired: string;
  mustBeNonNegative: string;
  dateRequired: string;

  noLedgerSelected: string;
  selectFileHint: string;
};

const en: Translations = {
  appName: "Ledger",
  langToggleLabel: "فارسی",

  newFolder: "New folder",
  folderNamePlaceholder: "Folder name...",
  add: "Add",
  addFile: "Add file",
  rename: "Rename",
  deleteFolder: "Delete folder",
  fileNamePlaceholder: "File name...",
  noFoldersYet: "No folders yet.",
  noFoldersHint: "Click + to create one.",

  deleteFolderTitle: (name) => `Delete folder "${name}"?`,
  deleteFolderDesc: "This will permanently delete this folder and all its files and transactions.",
  deleteFileTitle: (name) => `Delete "${name}"?`,
  deleteFileDesc: "This will permanently delete this file and all its transactions.",
  deleteTransactionTitle: "Delete transaction?",
  deleteTransactionDesc: (name) => `This will permanently remove "${name}" from this ledger.`,
  cancel: "Cancel",
  delete: "Delete",

  addTransaction: "Add Transaction",
  transactions: (n) => `${n} transaction${n !== 1 ? "s" : ""}`,
  noTransactionsYet: "No transactions yet",
  noTransactionsHint: 'Click "Add Transaction" to get started.',

  colName: "Name",
  colIncome: "Income",
  colExpense: "Expense",
  colProfit: "Profit",
  colDate: "Date",
  colDescription: "Description",
  colActions: "Actions",

  totalIncome: "Total Income",
  totalExpense: "Total Expense",
  totalProfit: "Total Profit",

  editTransaction: "Edit Transaction",
  saveChanges: "Save Changes",

  labelName: "Name",
  labelIncome: "Income ($)",
  labelExpense: "Expense ($)",
  labelDate: "Date",
  labelDescription: "Description",
  labelProfitAuto: "Profit (auto)",
  optional: "optional",

  placeholderName: "e.g. Monthly salary",
  placeholderNotes: "Additional notes...",

  nameRequired: "Name is required",
  mustBeNonNegative: "Must be a non-negative number",
  dateRequired: "Date is required",

  noLedgerSelected: "No Ledger Selected",
  selectFileHint: "Select a file from the sidebar to view transactions, or create a new one.",
};

const fa: Translations = {
  appName: "دفتر حساب",
  langToggleLabel: "English",

  newFolder: "پوشه جدید",
  folderNamePlaceholder: "نام پوشه...",
  add: "افزودن",
  addFile: "افزودن فایل",
  rename: "تغییر نام",
  deleteFolder: "حذف پوشه",
  fileNamePlaceholder: "نام فایل...",
  noFoldersYet: "هنوز پوشه‌ای وجود ندارد.",
  noFoldersHint: "برای ایجاد پوشه، + را کلیک کنید.",

  deleteFolderTitle: (name) => `حذف پوشه "${name}"؟`,
  deleteFolderDesc: "این عمل پوشه و تمام فایل‌ها و تراکنش‌های آن را برای همیشه حذف می‌کند.",
  deleteFileTitle: (name) => `حذف "${name}"؟`,
  deleteFileDesc: "این عمل فایل و تمام تراکنش‌های آن را برای همیشه حذف می‌کند.",
  deleteTransactionTitle: "حذف تراکنش؟",
  deleteTransactionDesc: (name) => `تراکنش "${name}" برای همیشه از این دفتر حذف می‌شود.`,
  cancel: "انصراف",
  delete: "حذف",

  addTransaction: "افزودن تراکنش",
  transactions: (n) => `${n} تراکنش`,
  noTransactionsYet: "هنوز تراکنشی وجود ندارد",
  noTransactionsHint: 'برای شروع روی "افزودن تراکنش" کلیک کنید.',

  colName: "نام",
  colIncome: "درآمد",
  colExpense: "هزینه",
  colProfit: "سود",
  colDate: "تاریخ",
  colDescription: "توضیحات",
  colActions: "عملیات",

  totalIncome: "مجموع درآمد",
  totalExpense: "مجموع هزینه",
  totalProfit: "مجموع سود",

  editTransaction: "ویرایش تراکنش",
  saveChanges: "ذخیره تغییرات",

  labelName: "نام",
  labelIncome: "درآمد ($)",
  labelExpense: "هزینه ($)",
  labelDate: "تاریخ",
  labelDescription: "توضیحات",
  labelProfitAuto: "سود (خودکار)",
  optional: "اختیاری",

  placeholderName: "مثال: حقوق ماهانه",
  placeholderNotes: "یادداشت اضافی...",

  nameRequired: "نام الزامی است",
  mustBeNonNegative: "باید عدد غیر منفی باشد",
  dateRequired: "تاریخ الزامی است",

  noLedgerSelected: "دفتری انتخاب نشده",
  selectFileHint: "یک فایل را از نوار کناری انتخاب کنید، یا یک فایل جدید بسازید.",
};

export const translations: Record<Lang, Translations> = { en, fa };

type LangContextType = {
  lang: Lang;
  t: Translations;
  isRTL: boolean;
  toggleLang: () => void;
};

const LangContext = createContext<LangContextType | null>(null);

const LANG_KEY = "accounting-lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const stored = localStorage.getItem(LANG_KEY);
    return stored === "fa" ? "fa" : "en";
  });

  const isRTL = lang === "fa";

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  const toggleLang = () => setLang((l) => (l === "en" ? "fa" : "en"));

  return (
    <LangContext.Provider value={{ lang, t: translations[lang], isRTL, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
