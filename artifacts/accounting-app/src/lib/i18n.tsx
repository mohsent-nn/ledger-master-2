import { createContext, useContext, useState, useEffect } from "react";

export type Lang = "en" | "fa";

export type Translations = {
  appName: string;
  langToggleLabel: string;

  // Sidebar
  newFolder: string;
  folderNamePlaceholder: string;
  add: string;
  addFile: string;
  rename: string;
  deleteFolder: string;
  fileNamePlaceholder: string;
  noFoldersYet: string;
  noFoldersHint: string;
  dashboard: string;
  ledger: string;
  settings: string;

  // Confirmations
  deleteFolderTitle: (name: string) => string;
  deleteFolderDesc: string;
  deleteFileTitle: (name: string) => string;
  deleteFileDesc: string;
  deleteTransactionTitle: string;
  deleteTransactionDesc: (name: string) => string;
  cancel: string;
  delete: string;
  confirm: string;
  yes: string;
  no: string;

  // Main panel / transactions
  addTransaction: string;
  transactions: (n: number) => string;
  noTransactionsYet: string;
  noTransactionsHint: string;

  // Table columns
  colName: string;
  colIncome: string;
  colExpense: string;
  colProfit: string;
  colDate: string;
  colDescription: string;
  colActions: string;
  colCategory: string;
  colCurrency: string;
  colDueDate: string;
  colPaid: string;

  // Totals
  totalIncome: string;
  totalExpense: string;
  totalProfit: string;
  total: string;

  // Dialog
  editTransaction: string;
  saveChanges: string;

  // Form labels
  labelName: string;
  labelIncome: string;
  labelExpense: string;
  labelDate: string;
  labelDescription: string;
  labelProfitAuto: string;
  labelCategory: string;
  labelCurrency: string;
  labelDueDate: string;
  labelIsPaid: string;
  labelReceipt: string;
  optional: string;

  // Placeholders
  placeholderName: string;
  placeholderNotes: string;

  // Validation
  nameRequired: string;
  mustBeNonNegative: string;
  dateRequired: string;

  // Empty state
  noLedgerSelected: string;
  selectFileHint: string;

  // Search & filters
  searchPlaceholder: string;
  filterToday: string;
  filterThisWeek: string;
  filterThisMonth: string;
  filterCustomRange: string;
  filterAll: string;
  dateFrom: string;
  dateTo: string;
  clearFilters: string;
  noResults: string;

  // Categories
  categoryFood: string;
  categoryRent: string;
  categoryShopping: string;
  categorySalary: string;
  categoryCar: string;
  categoryOther: string;
  allCategories: string;

  // Export
  exportExcel: string;
  exportPDF: string;
  exportedOn: string;

  // Dashboard
  dashboardTitle: string;
  monthlyOverview: string;
  recentActivity: string;
  noRecentActivity: string;
  incomeVsExpense: string;
  profitTrend: string;
  byCategory: string;
  thisMonth: string;
  allTime: string;

  // Dark mode
  darkMode: string;
  lightMode: string;

  // PIN
  pinTitle: string;
  pinSubtitle: string;
  pinEnter: string;
  pinWrong: string;
  pinSetTitle: string;
  pinSetSubtitle: string;
  pinConfirmTitle: string;
  pinMismatch: string;
  pinEnabled: string;
  pinDisabled: string;
  pinSetNew: string;
  pinRemove: string;
  pinLock: string;

  // Receipt
  uploadReceipt: string;
  viewReceipt: string;
  removeReceipt: string;
  receiptUploaded: string;

  // Reminders
  remindersTitle: string;
  dueToday: string;
  dueSoon: string;
  overdue: string;
  markPaid: string;
  paid: string;
  unpaid: string;

  // Settings
  security: string;
  appearance: string;
  language: string;
  currency: string;

  // Exchange Ledger
  exchangeLedger: string;
  exColDate: string;
  exColCustomer: string;
  exColType: string;
  exColCurrency: string;
  exColAmount: string;
  exColRate: string;
  exColTotalIRR: string;
  exColPaymentStatus: string;
  exBuy: string;
  exSell: string;
  exTotalBuy: string;
  exTotalSell: string;
  exProfit: string;
  exAddTransaction: string;
  exEditTransaction: string;
  exSearchPlaceholder: string;
  exFilterAllTypes: string;
  exAllCurrencies: string;
  exNoTransactions: string;
  exNoTransactionsHint: string;
  exNoResults: string;
  exDeleteTitle: string;
  exDeleteDesc: (name: string) => string;
  exLabelCustomer: string;
  exLabelType: string;
  exLabelAmount: string;
  exLabelRate: string;
  exLabelTotalIRR: string;
  exLabelPaymentStatus: string;
  exCustomerRequired: string;
  exAmountPositive: string;
  exRatePositive: string;
  exPaid: string;
  exUnpaid: string;
  exExportExcel: string;
  exExportPDF: string;
  exNoRecordsToExport: string;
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
  dashboard: "Dashboard",
  ledger: "Ledger",
  settings: "Settings",

  deleteFolderTitle: (name) => `Delete folder "${name}"?`,
  deleteFolderDesc: "This will permanently delete this folder and all its files and transactions.",
  deleteFileTitle: (name) => `Delete "${name}"?`,
  deleteFileDesc: "This will permanently delete this file and all its transactions.",
  deleteTransactionTitle: "Delete transaction?",
  deleteTransactionDesc: (name) => `This will permanently remove "${name}" from this ledger.`,
  cancel: "Cancel",
  delete: "Delete",
  confirm: "Confirm",
  yes: "Yes",
  no: "No",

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
  colCategory: "Category",
  colCurrency: "Currency",
  colDueDate: "Due Date",
  colPaid: "Paid",

  totalIncome: "Total Income",
  totalExpense: "Total Expense",
  totalProfit: "Total Profit",
  total: "Total",

  editTransaction: "Edit Transaction",
  saveChanges: "Save Changes",

  labelName: "Name",
  labelIncome: "Income",
  labelExpense: "Expense",
  labelDate: "Date",
  labelDescription: "Description",
  labelProfitAuto: "Profit (auto)",
  labelCategory: "Category",
  labelCurrency: "Currency",
  labelDueDate: "Due Date",
  labelIsPaid: "Paid",
  labelReceipt: "Receipt",
  optional: "optional",

  placeholderName: "e.g. Monthly salary",
  placeholderNotes: "Additional notes...",

  nameRequired: "Name is required",
  mustBeNonNegative: "Must be a non-negative number",
  dateRequired: "Date is required",

  noLedgerSelected: "No Ledger Selected",
  selectFileHint: "Select a file from the sidebar to view transactions, or create a new one.",

  searchPlaceholder: "Search by name, description or date...",
  filterToday: "Today",
  filterThisWeek: "This Week",
  filterThisMonth: "This Month",
  filterCustomRange: "Custom Range",
  filterAll: "All",
  dateFrom: "From",
  dateTo: "To",
  clearFilters: "Clear",
  noResults: "No transactions match your filters.",

  categoryFood: "Food",
  categoryRent: "Rent",
  categoryShopping: "Shopping",
  categorySalary: "Salary",
  categoryCar: "Car",
  categoryOther: "Other",
  allCategories: "All Categories",

  exportExcel: "Export Excel",
  exportPDF: "Export PDF",
  exportedOn: "Exported on",

  dashboardTitle: "Dashboard",
  monthlyOverview: "Monthly Overview",
  recentActivity: "Recent Activity",
  noRecentActivity: "No recent activity",
  incomeVsExpense: "Income vs Expense",
  profitTrend: "Profit Trend",
  byCategory: "By Category",
  thisMonth: "This Month",
  allTime: "All Time",

  darkMode: "Dark Mode",
  lightMode: "Light Mode",

  pinTitle: "App Locked",
  pinSubtitle: "Enter your 4-digit PIN to continue",
  pinEnter: "Unlock",
  pinWrong: "Incorrect PIN. Try again.",
  pinSetTitle: "Set PIN",
  pinSetSubtitle: "Enter a 4-digit PIN",
  pinConfirmTitle: "Confirm PIN",
  pinMismatch: "PINs don't match. Try again.",
  pinEnabled: "PIN protection enabled",
  pinDisabled: "PIN protection removed",
  pinSetNew: "Set PIN Lock",
  pinRemove: "Remove PIN",
  pinLock: "Lock App",

  uploadReceipt: "Upload Receipt",
  viewReceipt: "View Receipt",
  removeReceipt: "Remove",
  receiptUploaded: "Receipt attached",

  remindersTitle: "Reminders",
  dueToday: "Due today",
  dueSoon: "Due soon",
  overdue: "Overdue",
  markPaid: "Mark paid",
  paid: "Paid",
  unpaid: "Unpaid",

  security: "Security",
  appearance: "Appearance",
  language: "Language",
  currency: "Currency",

  exchangeLedger: "Exchange Ledger",
  exColDate: "Date",
  exColCustomer: "Customer",
  exColType: "Type",
  exColCurrency: "Currency",
  exColAmount: "Amount",
  exColRate: "Rate (IRR)",
  exColTotalIRR: "Total (IRR)",
  exColPaymentStatus: "Payment",
  exBuy: "Buy",
  exSell: "Sell",
  exTotalBuy: "Total Buy",
  exTotalSell: "Total Sell",
  exProfit: "Profit",
  exAddTransaction: "Add Record",
  exEditTransaction: "Edit Record",
  exSearchPlaceholder: "Search by customer name...",
  exFilterAllTypes: "All Types",
  exAllCurrencies: "All Currencies",
  exNoTransactions: "No exchange records yet",
  exNoTransactionsHint: "Click \"Add Record\" to log your first currency exchange.",
  exNoResults: "No records match your filters.",
  exDeleteTitle: "Delete record?",
  exDeleteDesc: (name) => `This will permanently remove the record for "${name}".`,
  exLabelCustomer: "Customer Name",
  exLabelType: "Transaction Type",
  exLabelAmount: "Amount",
  exLabelRate: "Rate (per unit in IRR)",
  exLabelTotalIRR: "Total in IRR (auto)",
  exLabelPaymentStatus: "Payment Status",
  exCustomerRequired: "Customer name is required",
  exAmountPositive: "Amount must be greater than 0",
  exRatePositive: "Rate must be greater than 0",
  exPaid: "Paid",
  exUnpaid: "Unpaid",
  exExportExcel: "Export Excel",
  exExportPDF: "Export PDF",
  exNoRecordsToExport: "No exchange records to export.",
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
  dashboard: "داشبورد",
  ledger: "دفتر",
  settings: "تنظیمات",

  deleteFolderTitle: (name) => `حذف پوشه "${name}"؟`,
  deleteFolderDesc: "این عمل پوشه و تمام فایل‌ها و تراکنش‌های آن را برای همیشه حذف می‌کند.",
  deleteFileTitle: (name) => `حذف "${name}"؟`,
  deleteFileDesc: "این عمل فایل و تمام تراکنش‌های آن را برای همیشه حذف می‌کند.",
  deleteTransactionTitle: "حذف تراکنش؟",
  deleteTransactionDesc: (name) => `تراکنش "${name}" برای همیشه از این دفتر حذف می‌شود.`,
  cancel: "انصراف",
  delete: "حذف",
  confirm: "تأیید",
  yes: "بله",
  no: "خیر",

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
  colCategory: "دسته‌بندی",
  colCurrency: "ارز",
  colDueDate: "سررسید",
  colPaid: "پرداخت شده",

  totalIncome: "مجموع درآمد",
  totalExpense: "مجموع هزینه",
  totalProfit: "مجموع سود",
  total: "جمع",

  editTransaction: "ویرایش تراکنش",
  saveChanges: "ذخیره تغییرات",

  labelName: "نام",
  labelIncome: "درآمد",
  labelExpense: "هزینه",
  labelDate: "تاریخ",
  labelDescription: "توضیحات",
  labelProfitAuto: "سود (خودکار)",
  labelCategory: "دسته‌بندی",
  labelCurrency: "ارز",
  labelDueDate: "سررسید",
  labelIsPaid: "پرداخت شده",
  labelReceipt: "رسید",
  optional: "اختیاری",

  placeholderName: "مثال: حقوق ماهانه",
  placeholderNotes: "یادداشت اضافی...",

  nameRequired: "نام الزامی است",
  mustBeNonNegative: "باید عدد غیر منفی باشد",
  dateRequired: "تاریخ الزامی است",

  noLedgerSelected: "دفتری انتخاب نشده",
  selectFileHint: "یک فایل را از نوار کناری انتخاب کنید، یا یک فایل جدید بسازید.",

  searchPlaceholder: "جستجو بر اساس نام، توضیحات یا تاریخ...",
  filterToday: "امروز",
  filterThisWeek: "این هفته",
  filterThisMonth: "این ماه",
  filterCustomRange: "بازه دلخواه",
  filterAll: "همه",
  dateFrom: "از",
  dateTo: "تا",
  clearFilters: "پاک کردن",
  noResults: "هیچ تراکنشی با فیلترهای شما مطابقت ندارد.",

  categoryFood: "غذا",
  categoryRent: "اجاره",
  categoryShopping: "خرید",
  categorySalary: "حقوق",
  categoryCar: "ماشین",
  categoryOther: "سایر",
  allCategories: "همه دسته‌ها",

  exportExcel: "خروجی اکسل",
  exportPDF: "خروجی PDF",
  exportedOn: "تاریخ خروجی",

  dashboardTitle: "داشبورد",
  monthlyOverview: "نمای ماهانه",
  recentActivity: "فعالیت اخیر",
  noRecentActivity: "فعالیت اخیری وجود ندارد",
  incomeVsExpense: "درآمد در مقابل هزینه",
  profitTrend: "روند سود",
  byCategory: "بر اساس دسته‌بندی",
  thisMonth: "این ماه",
  allTime: "همه زمان‌ها",

  darkMode: "حالت تاریک",
  lightMode: "حالت روشن",

  pinTitle: "برنامه قفل است",
  pinSubtitle: "برای ادامه رمز ۴ رقمی خود را وارد کنید",
  pinEnter: "باز کردن قفل",
  pinWrong: "رمز اشتباه است. دوباره تلاش کنید.",
  pinSetTitle: "تنظیم رمز",
  pinSetSubtitle: "یک رمز ۴ رقمی وارد کنید",
  pinConfirmTitle: "تأیید رمز",
  pinMismatch: "رمزها یکسان نیستند. دوباره تلاش کنید.",
  pinEnabled: "قفل رمز فعال شد",
  pinDisabled: "قفل رمز حذف شد",
  pinSetNew: "تنظیم قفل رمز",
  pinRemove: "حذف رمز",
  pinLock: "قفل کردن برنامه",

  uploadReceipt: "بارگذاری رسید",
  viewReceipt: "مشاهده رسید",
  removeReceipt: "حذف",
  receiptUploaded: "رسید پیوست شد",

  remindersTitle: "یادآوری‌ها",
  dueToday: "سررسید امروز",
  dueSoon: "سررسید نزدیک",
  overdue: "معوق",
  markPaid: "علامت‌گذاری به عنوان پرداخت شده",
  paid: "پرداخت شده",
  unpaid: "پرداخت نشده",

  security: "امنیت",
  appearance: "ظاهر",
  language: "زبان",
  currency: "ارز",

  exchangeLedger: "دفتر صرافی",
  exColDate: "تاریخ",
  exColCustomer: "مشتری",
  exColType: "نوع",
  exColCurrency: "ارز",
  exColAmount: "مقدار",
  exColRate: "نرخ (تومان)",
  exColTotalIRR: "جمع (تومان)",
  exColPaymentStatus: "پرداخت",
  exBuy: "خرید",
  exSell: "فروش",
  exTotalBuy: "جمع خرید",
  exTotalSell: "جمع فروش",
  exProfit: "سود",
  exAddTransaction: "افزودن رکورد",
  exEditTransaction: "ویرایش رکورد",
  exSearchPlaceholder: "جستجو بر اساس نام مشتری...",
  exFilterAllTypes: "همه انواع",
  exAllCurrencies: "همه ارزها",
  exNoTransactions: "هنوز رکوردی وجود ندارد",
  exNoTransactionsHint: "برای ثبت اولین معامله ارزی، «افزودن رکورد» را کلیک کنید.",
  exNoResults: "هیچ رکوردی با فیلترهای شما مطابقت ندارد.",
  exDeleteTitle: "حذف رکورد؟",
  exDeleteDesc: (name) => `رکورد مربوط به "${name}" برای همیشه حذف می‌شود.`,
  exLabelCustomer: "نام مشتری",
  exLabelType: "نوع تراکنش",
  exLabelAmount: "مقدار",
  exLabelRate: "نرخ (به ازای هر واحد به تومان)",
  exLabelTotalIRR: "جمع به تومان (خودکار)",
  exLabelPaymentStatus: "وضعیت پرداخت",
  exCustomerRequired: "نام مشتری الزامی است",
  exAmountPositive: "مقدار باید بزرگتر از صفر باشد",
  exRatePositive: "نرخ باید بزرگتر از صفر باشد",
  exPaid: "پرداخت شده",
  exUnpaid: "پرداخت نشده",
  exExportExcel: "خروجی اکسل",
  exExportPDF: "خروجی PDF",
  exNoRecordsToExport: "رکوردی برای خروجی وجود ندارد.",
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

export function getCategoryLabel(cat: string, t: Translations): string {
  const map: Record<string, string> = {
    food: t.categoryFood,
    rent: t.categoryRent,
    shopping: t.categoryShopping,
    salary: t.categorySalary,
    car: t.categoryCar,
    other: t.categoryOther,
  };
  return map[cat] ?? cat;
}
