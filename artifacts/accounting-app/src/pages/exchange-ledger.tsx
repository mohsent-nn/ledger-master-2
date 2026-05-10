import { useState, useMemo } from 'react';
import { useExchange } from '@/hooks/use-exchange';
import { useLang } from '@/lib/i18n';
import { ExchangeTransaction, ExchangeTransactionType, ExchangePaymentStatus, ExchangeCurrency } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowDownCircle,
  ArrowUpCircle,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Hash,
  CheckCircle2,
  Clock,
  X,
  FileDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { exportExchangeToExcel, exportExchangeToPDF } from '@/lib/export';
import { cn } from '@/lib/utils';

const EXCHANGE_CURRENCIES: ExchangeCurrency[] = ['USD', 'EUR', 'AED', 'GBP', 'CAD', 'TRY'];

function formatIRR(n: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
}

function formatAmount(n: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(n);
}

type FormState = {
  date: string;
  customerName: string;
  type: ExchangeTransactionType;
  currency: ExchangeCurrency;
  amount: string;
  rate: string;
  paymentStatus: ExchangePaymentStatus;
  description: string;
};

const EMPTY_FORM: FormState = {
  date: new Date().toISOString().split('T')[0],
  customerName: '',
  type: 'buy',
  currency: 'USD',
  amount: '',
  rate: '',
  paymentStatus: 'unpaid',
  description: '',
};

type FilterType = 'all' | 'buy' | 'sell';
type FilterCurrency = ExchangeCurrency | 'all';

export default function ExchangeLedger() {
  const { transactions, isLoaded, totalBuyIRR, totalSellIRR, profit, addTransaction, updateTransaction, deleteTransaction } = useExchange();
  const { t } = useLang();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<FilterType>('all');
  const [currencyFilter, setCurrencyFilter] = useState<FilterCurrency>('all');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const computedTotalIRR = (parseFloat(form.amount) || 0) * (parseFloat(form.rate) || 0);

  const filtered = useMemo(() => {
    return transactions.filter(tx => {
      const q = search.toLowerCase();
      const matchSearch = !q || tx.customerName.toLowerCase().includes(q) || tx.description.toLowerCase().includes(q);
      const matchType = typeFilter === 'all' || tx.type === typeFilter;
      const matchCurrency = currencyFilter === 'all' || tx.currency === currencyFilter;
      return matchSearch && matchType && matchCurrency;
    });
  }, [transactions, search, typeFilter, currencyFilter]);

  if (!isLoaded) return null;

  const filteredBuyIRR = filtered.filter(t => t.type === 'buy').reduce((s, t) => s + t.totalIRR, 0);
  const filteredSellIRR = filtered.filter(t => t.type === 'sell').reduce((s, t) => s + t.totalIRR, 0);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (tx: ExchangeTransaction) => {
    setEditingId(tx.id);
    setForm({
      date: tx.date,
      customerName: tx.customerName,
      type: tx.type,
      currency: tx.currency,
      amount: String(tx.amount),
      rate: String(tx.rate),
      paymentStatus: tx.paymentStatus,
      description: tx.description,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.customerName.trim()) errs.customerName = t.exCustomerRequired;
    if (!form.amount || parseFloat(form.amount) <= 0) errs.amount = t.exAmountPositive;
    if (!form.rate || parseFloat(form.rate) <= 0) errs.rate = t.exRatePositive;
    if (!form.date) errs.date = t.dateRequired;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const amount = parseFloat(form.amount);
    const rate = parseFloat(form.rate);
    const payload: Omit<ExchangeTransaction, 'id'> = {
      date: form.date,
      customerName: form.customerName.trim(),
      type: form.type,
      currency: form.currency,
      amount,
      rate,
      totalIRR: amount * rate,
      paymentStatus: form.paymentStatus,
      description: form.description.trim(),
    };
    if (editingId) {
      updateTransaction(editingId, payload);
    } else {
      addTransaction(payload);
    }
    setDialogOpen(false);
  };

  const hasFilters = search || typeFilter !== 'all' || currencyFilter !== 'all';

  const handleExportExcel = () => {
    const ok = exportExchangeToExcel(transactions, t);
    if (!ok) toast.info(t.exNoRecordsToExport);
  };

  const handleExportPDF = () => {
    const ok = exportExchangeToPDF(transactions, t);
    if (!ok) toast.info(t.exNoRecordsToExport);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">

      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-border bg-card flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">{t.exchangeLedger}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {transactions.length === 0
              ? t.exNoTransactionsHint
              : `${transactions.length} ${transactions.length === 1 ? 'record' : 'records'}`
            }
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={handleExportExcel} className="gap-2">
            <FileDown className="w-4 h-4" />
            {t.exExportExcel}
          </Button>
          <Button variant="outline" onClick={handleExportPDF} className="gap-2">
            <FileDown className="w-4 h-4" />
            {t.exExportPDF}
          </Button>
          <Button onClick={openAdd} className="gap-2">
            <Plus className="w-4 h-4" />
            {t.exAddTransaction}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="shrink-0 px-6 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <SummaryCard
          icon={<ArrowDownCircle className="w-5 h-5 text-blue-500" />}
          label={t.exTotalBuy}
          value={`﷼ ${formatIRR(totalBuyIRR)}`}
          bg="bg-blue-500/8 dark:bg-blue-500/10"
          valueColor="text-blue-600 dark:text-blue-400"
        />
        <SummaryCard
          icon={<ArrowUpCircle className="w-5 h-5 text-emerald-500" />}
          label={t.exTotalSell}
          value={`﷼ ${formatIRR(totalSellIRR)}`}
          bg="bg-emerald-500/8 dark:bg-emerald-500/10"
          valueColor="text-emerald-600 dark:text-emerald-400"
        />
        <SummaryCard
          icon={profit >= 0 ? <TrendingUp className="w-5 h-5 text-teal-500" /> : <TrendingDown className="w-5 h-5 text-red-500" />}
          label={t.exProfit}
          value={`﷼ ${formatIRR(Math.abs(profit))}`}
          bg={profit >= 0 ? "bg-teal-500/8 dark:bg-teal-500/10" : "bg-red-500/8 dark:bg-red-500/10"}
          valueColor={profit >= 0 ? "text-teal-600 dark:text-teal-400" : "text-red-600 dark:text-red-400"}
          prefix={profit < 0 ? '−' : ''}
        />
        <SummaryCard
          icon={<Hash className="w-5 h-5 text-violet-500" />}
          label="Transactions"
          value={String(transactions.length)}
          bg="bg-violet-500/8 dark:bg-violet-500/10"
          valueColor="text-violet-600 dark:text-violet-400"
        />
      </div>

      {/* Filters */}
      <div className="shrink-0 px-6 pb-3 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            className="ps-9 h-9 text-sm"
            placeholder={t.exSearchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="absolute end-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground"
              onClick={() => setSearch('')}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as FilterType)}>
          <SelectTrigger className="h-9 w-36 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.exFilterAllTypes}</SelectItem>
            <SelectItem value="buy">{t.exBuy}</SelectItem>
            <SelectItem value="sell">{t.exSell}</SelectItem>
          </SelectContent>
        </Select>

        <Select value={currencyFilter} onValueChange={(v) => setCurrencyFilter(v as FilterCurrency)}>
          <SelectTrigger className="h-9 w-40 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t.exAllCurrencies}</SelectItem>
            {EXCHANGE_CURRENCIES.map(c => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" className="h-9 text-xs gap-1.5" onClick={() => { setSearch(''); setTypeFilter('all'); setCurrencyFilter('all'); }}>
            <X className="w-3.5 h-3.5" />
            {t.clearFilters}
          </Button>
        )}
      </div>

      {/* Table / Empty State */}
      <div className="flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-4 p-8">
            <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center">
              <ArrowLeftRight className="w-6 h-6 text-muted-foreground/50" />
            </div>
            <div>
              <p className="font-medium text-foreground text-lg">
                {transactions.length === 0 ? t.exNoTransactions : t.exNoResults}
              </p>
              <p className="text-sm mt-1 max-w-md mx-auto">
                {transactions.length === 0 ? t.exNoTransactionsHint : ''}
              </p>
            </div>
            {transactions.length === 0 && (
              <Button onClick={openAdd} className="gap-2">
                <Plus className="w-4 h-4" />
                {t.exAddTransaction}
              </Button>
            )}
          </div>
        ) : (
          <div className="bg-card min-h-full">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card z-10 border-b border-border shadow-sm">
                <tr>
                  {[
                    t.exColDate,
                    t.exColCustomer,
                    t.exColType,
                    t.exColCurrency,
                    t.exColAmount,
                    t.exColRate,
                    t.exColTotalIRR,
                    t.exColPaymentStatus,
                    t.colDescription,
                    t.colActions,
                  ].map((h, i) => (
                    <th
                      key={i}
                      className={cn(
                        "px-4 py-3.5 text-start text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap bg-muted/30",
                        i >= 9 && "text-end"
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="group hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap text-xs">{tx.date}</td>
                    <td className="px-4 py-3.5 font-medium text-foreground">{tx.customerName}</td>
                    <td className="px-4 py-3.5">
                      <TypeBadge type={tx.type} t={t} />
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="outline" className="font-mono text-xs font-semibold tracking-wider">
                        {tx.currency}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground tabular-nums">
                      {formatAmount(tx.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground tabular-nums text-xs">
                      ﷼ {formatIRR(tx.rate)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">
                      <span className={tx.type === 'buy' ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'}>
                        ﷼ {formatIRR(tx.totalIRR)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <PaymentBadge status={tx.paymentStatus} t={t} />
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground max-w-48 truncate text-xs">
                      {tx.description || <span className="text-muted-foreground/30">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => openEdit(tx)}
                        >
                          <Pencil className="w-4 h-4 text-muted-foreground" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t.exDeleteTitle}</AlertDialogTitle>
                              <AlertDialogDescription>{t.exDeleteDesc(tx.customerName)}</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => deleteTransaction(tx.id)}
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

      {/* Footer totals */}
      {filtered.length > 0 && (
        <div className="shrink-0 border-t border-border bg-card px-6 py-3.5 flex flex-wrap items-center gap-6 shadow-[0_-4px_10px_-10px_rgba(0,0,0,0.1)]">
          <div className="flex items-center gap-2 min-w-max">
            <ArrowDownCircle className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">{t.exTotalBuy}:</span>
            <span className="text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">﷼ {formatIRR(filteredBuyIRR)}</span>
          </div>
          <div className="h-5 w-px bg-border hidden sm:block" />
          <div className="flex items-center gap-2 min-w-max">
            <ArrowUpCircle className="w-4 h-4 text-emerald-500" />
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">{t.exTotalSell}:</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">﷼ {formatIRR(filteredSellIRR)}</span>
          </div>
          <div className="h-5 w-px bg-border hidden sm:block" />
          <div className="flex items-center gap-2 min-w-max">
            {filteredSellIRR - filteredBuyIRR >= 0
              ? <TrendingUp className="w-4 h-4 text-teal-500" />
              : <TrendingDown className="w-4 h-4 text-red-500" />
            }
            <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">{t.exProfit}:</span>
            <span className={cn("text-sm font-bold tabular-nums", filteredSellIRR - filteredBuyIRR >= 0 ? "text-teal-600 dark:text-teal-400" : "text-red-500")}>
              {filteredSellIRR - filteredBuyIRR < 0 ? '−' : ''}﷼ {formatIRR(Math.abs(filteredSellIRR - filteredBuyIRR))}
            </span>
          </div>
          {filtered.length < transactions.length && (
            <span className="ms-auto text-xs text-muted-foreground">
              {filtered.length} / {transactions.length} records
            </span>
          )}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 py-4 border-b border-border bg-muted/30">
            <DialogTitle className="text-xl">
              {editingId ? t.exEditTransaction : t.exAddTransaction}
            </DialogTitle>
          </DialogHeader>

          <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
            <div className="grid sm:grid-cols-2 gap-5">

              {/* Date */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exColDate} <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
                  className="h-10"
                />
                {errors.date && <p className="text-xs text-destructive">{errors.date}</p>}
              </div>

              {/* Customer Name */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelCustomer} <span className="text-destructive">*</span>
                </Label>
                <Input
                  placeholder="e.g. John Smith"
                  value={form.customerName}
                  onChange={(e) => setForm(f => ({ ...f, customerName: e.target.value }))}
                  className="h-10"
                />
                {errors.customerName && <p className="text-xs text-destructive">{errors.customerName}</p>}
              </div>

              {/* Transaction Type */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelType}
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, type: 'buy' }))}
                    className={cn(
                      "h-10 rounded-md border text-sm font-medium flex items-center justify-center gap-2 transition-colors",
                      form.type === 'buy'
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <ArrowDownCircle className="w-4 h-4" />
                    {t.exBuy}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, type: 'sell' }))}
                    className={cn(
                      "h-10 rounded-md border text-sm font-medium flex items-center justify-center gap-2 transition-colors",
                      form.type === 'sell'
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    {t.exSell}
                  </button>
                </div>
              </div>

              {/* Currency */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelType !== t.exColCurrency ? t.exColCurrency : t.exColCurrency}
                </Label>
                <Select value={form.currency} onValueChange={(v) => setForm(f => ({ ...f, currency: v as ExchangeCurrency }))}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXCHANGE_CURRENCIES.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelAmount} <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  step="0.0001"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                  className="h-10 font-medium"
                />
                {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
              </div>

              {/* Rate */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelRate} <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">﷼</span>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    placeholder="0"
                    value={form.rate}
                    onChange={(e) => setForm(f => ({ ...f, rate: e.target.value }))}
                    className="h-10 ps-7 font-medium"
                  />
                </div>
                {errors.rate && <p className="text-xs text-destructive">{errors.rate}</p>}
              </div>

              {/* Total IRR (auto-calculated) */}
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelTotalIRR}
                </Label>
                <div className="h-10 px-3 flex items-center rounded-md border border-border bg-muted/50 font-bold text-base tabular-nums">
                  <span className="text-muted-foreground me-2">﷼</span>
                  <span className={cn(
                    form.type === 'buy' ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'
                  )}>
                    {formatIRR(computedTotalIRR)}
                  </span>
                </div>
              </div>

              {/* Payment Status */}
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.exLabelPaymentStatus}
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, paymentStatus: 'paid' }))}
                    className={cn(
                      "h-10 rounded-md border text-sm font-medium flex items-center justify-center gap-2 transition-colors",
                      form.paymentStatus === 'paid'
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {t.exPaid}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, paymentStatus: 'unpaid' }))}
                    className={cn(
                      "h-10 rounded-md border text-sm font-medium flex items-center justify-center gap-2 transition-colors",
                      form.paymentStatus === 'unpaid'
                        ? "bg-amber-500 text-white border-amber-500"
                        : "border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <Clock className="w-4 h-4" />
                    {t.exUnpaid}
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.labelDescription} <span className="text-muted-foreground/60 lowercase font-normal">({t.optional})</span>
                </Label>
                <Textarea
                  placeholder={t.placeholderNotes}
                  value={form.description}
                  onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={2}
                  className="resize-none"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-border bg-muted/30">
            <div className="w-full flex items-center justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>{t.cancel}</Button>
              <Button onClick={handleSubmit} className="px-6">
                {editingId ? t.saveChanges : t.exAddTransaction}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({ icon, label, value, bg, valueColor, prefix = '' }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  bg: string;
  valueColor: string;
  prefix?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-border p-4 flex flex-col gap-3", bg)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
        {icon}
      </div>
      <div className={cn("text-xl font-bold tabular-nums leading-none", valueColor)}>
        {prefix}{value}
      </div>
    </div>
  );
}

function TypeBadge({ type, t }: { type: ExchangeTransactionType; t: ReturnType<typeof useLang>['t'] }) {
  if (type === 'buy') {
    return (
      <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30 gap-1 font-medium">
        <ArrowDownCircle className="w-3 h-3" />
        {t.exBuy}
      </Badge>
    );
  }
  return (
    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30 gap-1 font-medium">
      <ArrowUpCircle className="w-3 h-3" />
      {t.exSell}
    </Badge>
  );
}

function PaymentBadge({ status, t }: { status: ExchangePaymentStatus; t: ReturnType<typeof useLang>['t'] }) {
  if (status === 'paid') {
    return (
      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 gap-1 text-xs">
        <CheckCircle2 className="w-3 h-3" />
        {t.exPaid}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 gap-1 text-xs">
      <Clock className="w-3 h-3" />
      {t.exUnpaid}
    </Badge>
  );
}
