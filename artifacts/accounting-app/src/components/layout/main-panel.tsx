import { useState, useMemo } from "react";
import { LedgerFile, Transaction, Category, Currency } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Pencil,
  Trash2,
  Plus,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Search,
  Download,
  FileSpreadsheet,
  FileText,
  Calendar,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, getCategoryLabel } from "@/lib/i18n";
import { exportToExcel, exportToPDF } from "@/lib/export";
import { useIsMobile } from "@/hooks/use-mobile";
import { isToday, isThisWeek, isThisMonth, parseISO, startOfDay, endOfDay, isBefore } from "date-fns";

type Actions = {
  addTransaction: (folderId: string, fileId: string, t: Omit<Transaction, "id" | "profit">) => void;
  updateTransaction: (folderId: string, fileId: string, txId: string, t: Omit<Transaction, "id" | "profit">) => void;
  deleteTransaction: (folderId: string, fileId: string, txId: string) => void;
  markPaid?: (folderId: string, fileId: string, txId: string, isPaid: boolean) => void;
};

type Props = {
  folderId: string;
  file: LedgerFile;
  actions: Actions;
};

type FormData = {
  name: string;
  income: string;
  expense: string;
  date: string;
  description: string;
  category: Category;
  currency: Currency;
  dueDate: string;
  isPaid: boolean;
  receiptUrl: string;
};

const emptyForm = (): FormData => ({
  name: "",
  income: "0",
  expense: "0",
  date: new Date().toISOString().split("T")[0],
  description: "",
  category: "other",
  currency: "CAD",
  dueDate: "",
  isPaid: false,
  receiptUrl: "",
});

function formatCurrency(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function ProfitCell({ value }: { value: number }) {
  if (value > 0) return <span className="font-semibold text-emerald-600">${formatCurrency(value)}</span>;
  if (value < 0) return <span className="font-semibold text-red-500">-${formatCurrency(Math.abs(value))}</span>;
  return <span className="text-muted-foreground">${formatCurrency(value)}</span>;
}

const categoryColors: Record<Category, string> = {
  food: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400 border-orange-200 dark:border-orange-500/30",
  rent: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border-blue-200 dark:border-blue-500/30",
  shopping: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 border-purple-200 dark:border-purple-500/30",
  salary: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30",
  car: "bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400 border-gray-200 dark:border-gray-500/30",
  other: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-400 border-slate-200 dark:border-slate-500/30",
};

export function MainPanel({ folderId, file, actions }: Props) {
  const { t } = useLang();
  const isMobile = useIsMobile();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormData>>({});

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "week" | "month" | "custom">("all");
  const [customDateFrom, setCustomDateFrom] = useState("");
  const [customDateTo, setCustomDateTo] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");

  const openAdd = () => {
    setEditingTx(null);
    setForm(emptyForm());
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setForm({
      name: tx.name,
      income: tx.income.toString(),
      expense: tx.expense.toString(),
      date: tx.date,
      description: tx.description,
      category: tx.category || "other",
      currency: tx.currency || "CAD",
      dueDate: tx.dueDate || "",
      isPaid: tx.isPaid || false,
      receiptUrl: tx.receiptUrl || "",
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = t.nameRequired;
    const inc = parseFloat(form.income);
    const exp = parseFloat(form.expense);
    if (isNaN(inc) || inc < 0) e.income = t.mustBeNonNegative;
    if (isNaN(exp) || exp < 0) e.expense = t.mustBeNonNegative;
    if (!form.date) e.date = t.dateRequired;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const data: Omit<Transaction, "id" | "profit"> = {
      name: form.name.trim(),
      income: parseFloat(form.income) || 0,
      expense: parseFloat(form.expense) || 0,
      date: form.date,
      description: form.description.trim(),
      category: form.category,
      currency: form.currency,
      dueDate: form.dueDate || undefined,
      isPaid: form.isPaid,
      receiptUrl: form.receiptUrl || undefined,
    };
    if (editingTx) {
      actions.updateTransaction(folderId, file.id, editingTx.id, data);
    } else {
      actions.addTransaction(folderId, file.id, data);
    }
    setDialogOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, receiptUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredTransactions = useMemo(() => {
    return file.transactions.filter((tx) => {
      // Search
      const searchLower = search.toLowerCase();
      const matchesSearch =
        search === "" ||
        tx.name.toLowerCase().includes(searchLower) ||
        tx.description.toLowerCase().includes(searchLower) ||
        tx.date.includes(searchLower);

      // Category
      const matchesCategory = categoryFilter === "all" || tx.category === categoryFilter;

      // Date
      let matchesDate = true;
      if (dateFilter !== "all") {
        const txDate = parseISO(tx.date);
        if (dateFilter === "today") {
          matchesDate = isToday(txDate);
        } else if (dateFilter === "week") {
          matchesDate = isThisWeek(txDate);
        } else if (dateFilter === "month") {
          matchesDate = isThisMonth(txDate);
        } else if (dateFilter === "custom") {
          if (customDateFrom) {
            matchesDate = matchesDate && txDate >= startOfDay(parseISO(customDateFrom));
          }
          if (customDateTo) {
            matchesDate = matchesDate && txDate <= endOfDay(parseISO(customDateTo));
          }
        }
      }

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [file.transactions, search, categoryFilter, dateFilter, customDateFrom, customDateTo]);

  const totalIncome = filteredTransactions.reduce((sum, tx) => sum + tx.income, 0);
  const totalExpense = filteredTransactions.reduce((sum, tx) => sum + tx.expense, 0);
  const totalProfit = totalIncome - totalExpense;

  const tableHeaders = [
    { key: "name", label: t.colName, alignEnd: false },
    { key: "category", label: t.colCategory, alignEnd: false },
    { key: "currency", label: t.colCurrency, alignEnd: false },
    { key: "income", label: t.colIncome, alignEnd: false },
    { key: "expense", label: t.colExpense, alignEnd: false },
    { key: "profit", label: t.colProfit, alignEnd: false },
    { key: "date", label: t.colDate, alignEnd: false },
    { key: "dueDate", label: t.colDueDate, alignEnd: false },
    { key: "actions", label: t.colActions, alignEnd: true },
  ];

  const getDueDateStatus = (dueDate?: string, isPaid?: boolean) => {
    if (!dueDate) return null;
    if (isPaid) return { color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10", icon: <CheckCircle2 className="w-3.5 h-3.5" /> };
    
    const due = parseISO(dueDate);
    if (isBefore(due, startOfDay(new Date()))) {
      return { color: "text-red-500 bg-red-50 dark:bg-red-500/10", icon: <AlertCircle className="w-3.5 h-3.5" /> };
    }
    if (isBefore(due, startOfDay(new Date(Date.now() + 3 * 86400000)))) {
      return { color: "text-amber-500 bg-amber-50 dark:bg-amber-500/10", icon: <Clock className="w-3.5 h-3.5" /> };
    }
    return { color: "text-blue-500 bg-blue-50 dark:bg-blue-500/10", icon: <Calendar className="w-3.5 h-3.5" /> };
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">
      {/* Header & Controls */}
      <div className="p-4 md:px-6 md:py-5 border-b border-border flex flex-col gap-4 bg-card shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">{file.name}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{t.transactions(filteredTransactions.length)}</p>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="hidden sm:flex gap-1.5 h-9">
                  <Download className="w-4 h-4" />
                  <span className="hidden lg:inline">{t.exportExcel}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => exportToExcel({ ...file, transactions: filteredTransactions }, t)}>
                  <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-600" />
                  {t.exportExcel}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportToPDF({ ...file, transactions: filteredTransactions }, t)}>
                  <FileText className="w-4 h-4 mr-2 text-red-500" />
                  {t.exportPDF}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={openAdd}
              size="sm"
              className="gap-1.5 h-9"
              data-testid="button-add-transaction"
            >
              <Plus className="w-4 h-4" />
              {t.addTransaction}
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col xl:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 bg-background"
            />
            {search && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={() => setSearch("")}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v as any)}>
              <SelectTrigger className="h-9 w-[140px] bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.allCategories}</SelectItem>
                <SelectItem value="food">{getCategoryLabel("food", t)}</SelectItem>
                <SelectItem value="rent">{getCategoryLabel("rent", t)}</SelectItem>
                <SelectItem value="shopping">{getCategoryLabel("shopping", t)}</SelectItem>
                <SelectItem value="salary">{getCategoryLabel("salary", t)}</SelectItem>
                <SelectItem value="car">{getCategoryLabel("car", t)}</SelectItem>
                <SelectItem value="other">{getCategoryLabel("other", t)}</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex bg-muted p-0.5 rounded-md border border-border">
              {(["all", "today", "week", "month", "custom"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDateFilter(filter)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-sm transition-all whitespace-nowrap",
                    dateFilter === filter 
                      ? "bg-background text-foreground shadow-sm" 
                      : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                  )}
                >
                  {filter === "all" ? t.filterAll : 
                   filter === "today" ? t.filterToday : 
                   filter === "week" ? t.filterThisWeek : 
                   filter === "month" ? t.filterThisMonth : 
                   t.filterCustomRange}
                </button>
              ))}
            </div>

            {dateFilter === "custom" && (
              <div className="flex items-center gap-2 bg-background border border-border rounded-md px-2">
                <span className="text-xs text-muted-foreground">{t.dateFrom}</span>
                <input 
                  type="date" 
                  value={customDateFrom} 
                  onChange={(e) => setCustomDateFrom(e.target.value)}
                  className="bg-transparent text-sm h-8 outline-none w-32"
                />
                <span className="text-xs text-muted-foreground">{t.dateTo}</span>
                <input 
                  type="date" 
                  value={customDateTo} 
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="bg-transparent text-sm h-8 outline-none w-32"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-muted/20">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-4 p-8">
            <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center">
              <Search className="w-6 h-6 text-muted-foreground/50" />
            </div>
            <div>
              <p className="font-medium text-foreground text-lg">{t.noResults}</p>
              <p className="text-sm mt-1 max-w-md mx-auto">{file.transactions.length === 0 ? t.noTransactionsHint : "Try adjusting your search or filters to find what you're looking for."}</p>
            </div>
            {(search || categoryFilter !== "all" || dateFilter !== "all") && (
              <Button 
                variant="outline" 
                onClick={() => { setSearch(""); setCategoryFilter("all"); setDateFilter("all"); }}
                className="mt-2"
              >
                {t.clearFilters}
              </Button>
            )}
          </div>
        ) : isMobile ? (
          // Mobile Card View
          <div className="p-4 space-y-3">
            {filteredTransactions.map((tx) => (
              <div key={tx.id} className="bg-card rounded-xl border border-border p-4 shadow-sm relative group overflow-hidden">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-foreground">{tx.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className={cn("text-[10px] h-5 px-1.5 border", categoryColors[tx.category])}>
                        {getCategoryLabel(tx.category, t)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{tx.date}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <ProfitCell value={tx.profit} />
                    <div className="text-xs text-muted-foreground mt-1">{tx.currency}</div>
                  </div>
                </div>

                {tx.dueDate && (
                  <div className={cn("flex items-center justify-between text-xs px-2.5 py-1.5 rounded-md mb-3 border", getDueDateStatus(tx.dueDate, tx.isPaid)?.color)}>
                    <div className="flex items-center gap-1.5 font-medium">
                      {getDueDateStatus(tx.dueDate, tx.isPaid)?.icon}
                      {t.colDueDate}: {tx.dueDate}
                    </div>
                    {tx.isPaid ? (
                      <Badge variant="outline" className="h-5 text-[10px] bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30">
                        {t.paid}
                      </Badge>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="h-5 text-[10px] bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30">
                          {t.unpaid}
                        </Badge>
                        {actions.markPaid && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-[10px] px-2"
                            onClick={() => actions.markPaid!(folderId, file.id, tx.id, true)}
                          >
                            <Check className="w-3 h-3 mr-1" />
                            {t.markPaid}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-1 mt-2 border-t border-border pt-3">
                  <Button variant="secondary" size="sm" className="h-8" onClick={() => openEdit(tx)}>
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    {t.rename}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm" className="h-8">
                        <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                        {t.delete}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t.deleteTransactionTitle}</AlertDialogTitle>
                        <AlertDialogDescription>{t.deleteTransactionDesc(tx.name)}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                        <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => actions.deleteTransaction(folderId, file.id, tx.id)}>
                          {t.delete}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Desktop Table View
          <div className="bg-card min-h-full">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card z-10 shadow-sm border-b border-border">
                <tr>
                  {tableHeaders.map((h) => (
                    <th
                      key={h.key}
                      className={cn(
                        "px-4 py-3.5 text-start text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap bg-muted/30",
                        h.alignEnd && "text-end"
                      )}
                    >
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="group hover:bg-muted/40 transition-colors"
                  >
                    <td className="px-4 py-3.5 font-medium text-foreground">{tx.name}
                      {tx.receiptUrl && <span title={t.receiptUploaded}><FileText className="inline w-3 h-3 ml-1.5 text-muted-foreground" /></span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="outline" className={cn("text-[11px] font-medium border shadow-sm", categoryColors[tx.category])}>
                        {getCategoryLabel(tx.category, t)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="secondary" className="text-[10px] font-medium uppercase tracking-widest bg-muted text-muted-foreground">
                        {tx.currency}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-emerald-600 font-medium">${formatCurrency(tx.income)}</td>
                    <td className="px-4 py-3.5 text-red-500 font-medium">${formatCurrency(tx.expense)}</td>
                    <td className="px-4 py-3.5">
                      <ProfitCell value={tx.profit} />
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">{tx.date}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {tx.dueDate ? (
                        <div className="flex items-center gap-2">
                          <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1", getDueDateStatus(tx.dueDate, tx.isPaid)?.color)}>
                            {getDueDateStatus(tx.dueDate, tx.isPaid)?.icon}
                            {tx.dueDate}
                          </span>
                          {!tx.isPaid && actions.markPaid && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-6 text-[10px] px-2 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => actions.markPaid!(folderId, file.id, tx.id, true)}
                            >
                              <Check className="w-3 h-3 mr-1" />
                              {t.markPaid}
                            </Button>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground/40">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => openEdit(tx)}
                          title={t.rename}
                        >
                          <Pencil className="w-4 h-4 text-muted-foreground" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              title={t.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t.deleteTransactionTitle}</AlertDialogTitle>
                              <AlertDialogDescription>{t.deleteTransactionDesc(tx.name)}</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => actions.deleteTransaction(folderId, file.id, tx.id)}
                              >
                                {t.delete}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Totals Footer */}
      <div className="border-t border-border bg-card px-4 md:px-6 py-4 shrink-0 flex items-center justify-between flex-wrap gap-4 shadow-[0_-4px_10px_-10px_rgba(0,0,0,0.1)]">
        <div className="flex items-center gap-6 overflow-x-auto pb-1 md:pb-0 w-full md:w-auto">
          <div className="flex items-center gap-2.5 min-w-max">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{t.totalIncome}</div>
              <div className="text-sm font-bold text-emerald-600">${formatCurrency(totalIncome)}</div>
            </div>
          </div>
          <div className="h-8 w-px bg-border/60 hidden sm:block" />
          <div className="flex items-center gap-2.5 min-w-max">
            <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{t.totalExpense}</div>
              <div className="text-sm font-bold text-red-500">${formatCurrency(totalExpense)}</div>
            </div>
          </div>
          <div className="h-8 w-px bg-border/60 hidden sm:block" />
          <div className="flex items-center gap-2.5 min-w-max">
            <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", totalProfit >= 0 ? "bg-primary/10" : "bg-red-500/10")}>
              <ArrowRightLeft className={cn("w-4 h-4", totalProfit >= 0 ? "text-primary" : "text-red-500")} />
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{t.totalProfit}</div>
              <div className="text-lg font-bold"><ProfitCell value={totalProfit} /></div>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 py-4 border-b border-border bg-muted/30">
            <DialogTitle className="text-xl">{editingTx ? t.editTransaction : t.addTransaction}</DialogTitle>
          </DialogHeader>
          
          <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="tx-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelName} <span className="text-destructive">*</span></Label>
                <Input
                  id="tx-name"
                  placeholder={t.placeholderName}
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  className="h-10 text-base"
                />
                {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-category" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelCategory}</Label>
                <Select value={form.category} onValueChange={(v) => setForm(f => ({ ...f, category: v as Category }))}>
                  <SelectTrigger id="tx-category" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="food">{getCategoryLabel("food", t)}</SelectItem>
                    <SelectItem value="rent">{getCategoryLabel("rent", t)}</SelectItem>
                    <SelectItem value="shopping">{getCategoryLabel("shopping", t)}</SelectItem>
                    <SelectItem value="salary">{getCategoryLabel("salary", t)}</SelectItem>
                    <SelectItem value="car">{getCategoryLabel("car", t)}</SelectItem>
                    <SelectItem value="other">{getCategoryLabel("other", t)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-currency" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelCurrency}</Label>
                <Select value={form.currency} onValueChange={(v) => setForm(f => ({ ...f, currency: v as Currency }))}>
                  <SelectTrigger id="tx-currency" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CAD">CAD</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="IRR">IRR</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-income" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelIncome}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="tx-income"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={form.income}
                    onChange={(e) => setForm(f => ({ ...f, income: e.target.value }))}
                    className="pl-7 h-10 font-medium text-emerald-600 focus-visible:ring-emerald-500"
                  />
                </div>
                {errors.income && <p className="text-xs text-destructive mt-1">{errors.income}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-expense" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelExpense}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="tx-expense"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={form.expense}
                    onChange={(e) => setForm(f => ({ ...f, expense: e.target.value }))}
                    className="pl-7 h-10 font-medium text-red-500 focus-visible:ring-red-500"
                  />
                </div>
                {errors.expense && <p className="text-xs text-destructive mt-1">{errors.expense}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-date" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelDate} <span className="text-destructive">*</span></Label>
                <Input
                  id="tx-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                  className="h-10"
                />
                {errors.date && <p className="text-xs text-destructive mt-1">{errors.date}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="tx-due-date" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelDueDate} <span className="text-muted-foreground/60 lowercase font-normal">({t.optional})</span></Label>
                <Input
                  id="tx-due-date"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm(f => ({ ...f, dueDate: e.target.value }))}
                  className="h-10"
                />
              </div>

              {form.dueDate && (
                <div className="sm:col-span-2 flex items-center space-x-2 bg-muted/50 p-3 rounded-lg border border-border">
                  <Checkbox 
                    id="tx-is-paid" 
                    checked={form.isPaid} 
                    onCheckedChange={(c) => setForm(f => ({ ...f, isPaid: c as boolean }))} 
                  />
                  <Label htmlFor="tx-is-paid" className="cursor-pointer font-medium">{t.labelIsPaid}</Label>
                </div>
              )}

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="tx-description" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.labelDescription} <span className="text-muted-foreground/60 lowercase font-normal">({t.optional})</span>
                </Label>
                <Textarea
                  id="tx-description"
                  placeholder={t.placeholderNotes}
                  value={form.description}
                  onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="resize-none"
                />
              </div>

              <div className="space-y-3 sm:col-span-2 pt-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelReceipt}</Label>
                
                {form.receiptUrl ? (
                  <div className="relative rounded-lg border border-border overflow-hidden bg-muted/30 p-2 flex items-start gap-4">
                    <div className="h-20 w-20 rounded bg-background flex-shrink-0 overflow-hidden border border-border">
                      <img src={form.receiptUrl} alt="Receipt" className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 py-1">
                      <p className="text-sm font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> {t.receiptUploaded}</p>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="mt-3 h-7 text-xs" 
                        onClick={() => setForm(f => ({ ...f, receiptUrl: "" }))}
                      >
                        {t.removeReceipt}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors bg-background">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground font-medium">{t.uploadReceipt}</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-border bg-muted/30 mt-0">
            <div className="w-full flex items-center justify-between">
              <div className="bg-background px-3 py-1.5 rounded-md border border-border shadow-sm flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.labelProfitAuto}</span>
                <span className="text-sm"><ProfitCell value={(parseFloat(form.income) || 0) - (parseFloat(form.expense) || 0)} /></span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>{t.cancel}</Button>
                <Button onClick={handleSubmit} className="px-6">
                  {editingTx ? t.saveChanges : t.addTransaction}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
