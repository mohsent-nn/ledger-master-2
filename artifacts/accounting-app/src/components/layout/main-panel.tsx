import { useState } from "react";
import { LedgerFile, Transaction } from "@/lib/types";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Trash2, Plus, TrendingUp, TrendingDown, ArrowRightLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type Actions = {
  addTransaction: (folderId: string, fileId: string, t: Omit<Transaction, "id" | "profit">) => void;
  updateTransaction: (folderId: string, fileId: string, txId: string, t: Omit<Transaction, "id" | "profit">) => void;
  deleteTransaction: (folderId: string, fileId: string, txId: string) => void;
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
};

const emptyForm = (): FormData => ({
  name: "",
  income: "0",
  expense: "0",
  date: new Date().toISOString().split("T")[0],
  description: "",
});

function formatCurrency(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function ProfitCell({ value }: { value: number }) {
  if (value > 0) return <span className="font-semibold text-emerald-600">${formatCurrency(value)}</span>;
  if (value < 0) return <span className="font-semibold text-red-500">-${formatCurrency(Math.abs(value))}</span>;
  return <span className="text-muted-foreground">${formatCurrency(value)}</span>;
}

export function MainPanel({ folderId, file, actions }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormData>>({});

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
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = "Name is required";
    const inc = parseFloat(form.income);
    const exp = parseFloat(form.expense);
    if (isNaN(inc) || inc < 0) e.income = "Must be a non-negative number";
    if (isNaN(exp) || exp < 0) e.expense = "Must be a non-negative number";
    if (!form.date) e.date = "Date is required";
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
    };
    if (editingTx) {
      actions.updateTransaction(folderId, file.id, editingTx.id, data);
    } else {
      actions.addTransaction(folderId, file.id, data);
    }
    setDialogOpen(false);
  };

  // Totals
  const totalIncome = file.transactions.reduce((sum, t) => sum + t.income, 0);
  const totalExpense = file.transactions.reduce((sum, t) => sum + t.expense, 0);
  const totalProfit = totalIncome - totalExpense;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-card shrink-0">
        <div>
          <h1 className="text-lg font-semibold text-foreground">{file.name}</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{file.transactions.length} transaction{file.transactions.length !== 1 ? "s" : ""}</p>
        </div>
        <Button
          onClick={openAdd}
          size="sm"
          className="gap-1.5"
          data-testid="button-add-transaction"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </Button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {file.transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-3 p-8">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
              <ArrowRightLeft className="w-6 h-6 text-primary/60" />
            </div>
            <div>
              <p className="font-medium text-foreground">No transactions yet</p>
              <p className="text-sm mt-1">Click "Add Transaction" to get started.</p>
            </div>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm z-10">
              <tr>
                {["Name", "Income", "Expense", "Profit", "Date", "Description", "Actions"].map((h) => (
                  <th
                    key={h}
                    className={cn(
                      "px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border whitespace-nowrap",
                      h === "Actions" && "text-right"
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {file.transactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="group hover:bg-muted/40 transition-colors"
                  data-testid={`row-transaction-${tx.id}`}
                >
                  <td className="px-4 py-3 font-medium text-foreground">{tx.name}</td>
                  <td className="px-4 py-3 text-emerald-600 font-medium">${formatCurrency(tx.income)}</td>
                  <td className="px-4 py-3 text-red-500 font-medium">${formatCurrency(tx.expense)}</td>
                  <td className="px-4 py-3">
                    <ProfitCell value={tx.profit} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{tx.date}</td>
                  <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{tx.description || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => openEdit(tx)}
                        data-testid={`button-edit-transaction-${tx.id}`}
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            data-testid={`button-delete-transaction-${tx.id}`}
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
                            <AlertDialogDescription>This will permanently remove "{tx.name}" from this ledger.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => actions.deleteTransaction(folderId, file.id, tx.id)}
                            >
                              Delete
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
        )}
      </div>

      {/* Totals bar */}
      <div className="border-t border-border bg-muted/50 px-6 py-3 shrink-0 flex items-center gap-8">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Total Income</span>
          <span className="text-sm font-semibold text-emerald-600">${formatCurrency(totalIncome)}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-red-500" />
          <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Total Expense</span>
          <span className="text-sm font-semibold text-red-500">${formatCurrency(totalExpense)}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2">
          <ArrowRightLeft className={cn("w-4 h-4", totalProfit >= 0 ? "text-primary" : "text-red-500")} />
          <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Total Profit</span>
          <ProfitCell value={totalProfit} />
        </div>
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTx ? "Edit Transaction" : "Add Transaction"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="tx-name">Name <span className="text-destructive">*</span></Label>
              <Input
                id="tx-name"
                data-testid="input-tx-name"
                placeholder="e.g. Monthly salary"
                value={form.name}
                onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tx-income">Income ($)</Label>
                <Input
                  id="tx-income"
                  data-testid="input-tx-income"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.income}
                  onChange={(e) => setForm(f => ({ ...f, income: e.target.value }))}
                />
                {errors.income && <p className="text-xs text-destructive">{errors.income}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tx-expense">Expense ($)</Label>
                <Input
                  id="tx-expense"
                  data-testid="input-tx-expense"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={form.expense}
                  onChange={(e) => setForm(f => ({ ...f, expense: e.target.value }))}
                />
                {errors.expense && <p className="text-xs text-destructive">{errors.expense}</p>}
              </div>
            </div>

            {/* Live profit preview */}
            <div className="rounded-md bg-muted px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Profit (auto)</span>
              <ProfitCell value={(parseFloat(form.income) || 0) - (parseFloat(form.expense) || 0)} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tx-date">Date <span className="text-destructive">*</span></Label>
              <Input
                id="tx-date"
                data-testid="input-tx-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
              />
              {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tx-description">Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
              <Textarea
                id="tx-description"
                data-testid="input-tx-description"
                placeholder="Additional notes..."
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                rows={2}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} data-testid="button-submit-transaction">
              {editingTx ? "Save Changes" : "Add Transaction"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
