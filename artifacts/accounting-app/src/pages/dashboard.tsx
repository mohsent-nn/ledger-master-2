import { useMemo } from "react";
import { useAccounting } from "@/hooks/use-accounting";
import { useLang, getCategoryLabel } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Hash,
  Bell,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = ["#0ea5e9", "#f59e0b", "#10b981", "#f43f5e", "#8b5cf6", "#6366f1"];

export default function Dashboard() {
  const { allTransactions, isLoaded } = useAccounting();
  const { t, isRTL } = useLang();

  const {
    totalIncome,
    totalExpense,
    totalProfit,
    txCount,
    monthlyData,
    categoryData,
    recentActivity,
    reminders,
  } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let profit = 0;

    const monthlyMap: Record<string, { income: number; expense: number; profit: number }> = {};
    const catMap: Record<string, number> = {};
    
    // For sorting last 6 months correctly
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months.push(key);
      monthlyMap[key] = { income: 0, expense: 0, profit: 0 };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reminderItems: any[] = [];

    allTransactions.forEach((tx) => {
      income += tx.income;
      expense += tx.expense;
      profit += tx.profit;

      const txDate = new Date(tx.date);
      const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap[monthKey]) {
        monthlyMap[monthKey].income += tx.income;
        monthlyMap[monthKey].expense += tx.expense;
        monthlyMap[monthKey].profit += tx.profit;
      }

      catMap[tx.category] = (catMap[tx.category] || 0) + (tx.income + tx.expense);

      if (tx.dueDate && !tx.isPaid) {
        const dueDate = new Date(tx.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let group = "";
        if (diffDays < 0) group = t.overdue;
        else if (diffDays === 0) group = t.dueToday;
        else if (diffDays <= 7) group = t.dueSoon;
        
        if (group) {
          reminderItems.push({ ...tx, diffDays, group });
        }
      }
    });

    const mData = months.map((key) => {
      const [y, m] = key.split("-");
      const d = new Date(parseInt(y), parseInt(m) - 1, 1);
      const label = d.toLocaleDateString("en-US", { month: "short" });
      return {
        name: label,
        income: monthlyMap[key].income,
        expense: monthlyMap[key].expense,
        profit: monthlyMap[key].profit,
      };
    });

    const cData = Object.entries(catMap)
      .map(([cat, value]) => ({ name: cat, value }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    const recent = [...allTransactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);

    reminderItems.sort((a, b) => a.diffDays - b.diffDays);

    return {
      totalIncome: income,
      totalExpense: expense,
      totalProfit: profit,
      txCount: allTransactions.length,
      monthlyData: mData,
      categoryData: cData,
      recentActivity: recent,
      reminders: reminderItems,
    };
  }, [allTransactions, t]);

  if (!isLoaded) return null;

  const formatCurrency = (val: number) =>
    val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-foreground">{t.dashboardTitle}</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
              {t.totalIncome}
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(totalIncome)}
            </div>
            <p className="text-xs text-emerald-600/70 dark:text-emerald-400/70 mt-1">{t.allTime}</p>
          </CardContent>
        </Card>

        <Card className="bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-red-800 dark:text-red-300">
              {t.totalExpense}
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700 dark:text-red-400">
              {formatCurrency(totalExpense)}
            </div>
            <p className="text-xs text-red-600/70 dark:text-red-400/70 mt-1">{t.allTime}</p>
          </CardContent>
        </Card>

        <Card className="bg-teal-50 dark:bg-teal-950/20 border-teal-100 dark:border-teal-900/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-teal-800 dark:text-teal-300">
              {t.totalProfit}
            </CardTitle>
            <ArrowRightLeft className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                totalProfit >= 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-red-700 dark:text-red-400"
              }`}
            >
              {formatCurrency(totalProfit)}
            </div>
            <p className="text-xs text-teal-600/70 dark:text-teal-400/70 mt-1">{t.allTime}</p>
          </CardContent>
        </Card>

        <Card className="bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-indigo-800 dark:text-indigo-300">
              {t.transactions(0).replace("0 ", "").trim()}
            </CardTitle>
            <Hash className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-400">
              {txCount}
            </div>
            <p className="text-xs text-indigo-600/70 dark:text-indigo-400/70 mt-1">{t.allTime}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1 md:col-span-2 lg:col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>{t.monthlyOverview}</CardTitle>
            <CardDescription>{t.incomeVsExpense}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', color: 'var(--color-card-foreground)' }}
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="income" name={t.colIncome} stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" name={t.colExpense} stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>{t.profitTrend}</CardTitle>
            <CardDescription>{t.thisMonth}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', color: 'var(--color-card-foreground)' }}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="profit" name={t.colProfit} stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>{t.byCategory}</CardTitle>
            <CardDescription>{t.allTime}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    nameKey="name"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => getCategoryLabel(label, t)}
                    contentStyle={{ borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', color: 'var(--color-card-foreground)' }}
                  />
                  <Legend formatter={(value) => getCategoryLabel(value, t)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm">{t.noRecentActivity}</p>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 lg:col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>{t.remindersTitle}</CardTitle>
            <CardDescription>{t.dueSoon}</CardDescription>
          </CardHeader>
          <CardContent>
            {reminders.length > 0 ? (
              <div className="space-y-4">
                {reminders.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg border bg-card/50">
                    <div className="flex items-start gap-3">
                      <div className={cn("mt-0.5 p-1.5 rounded-full", tx.diffDays < 0 ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : tx.diffDays === 0 ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30')}>
                        {tx.diffDays < 0 ? <AlertTriangle className="w-4 h-4" /> : tx.diffDays === 0 ? <Bell className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{tx.name}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <span>{tx.fileName}</span>
                          <span>•</span>
                          <span className={cn("font-medium", tx.diffDays < 0 ? 'text-red-600 dark:text-red-400' : tx.diffDays === 0 ? 'text-amber-600 dark:text-amber-400' : '')}>
                            {tx.group} ({new Date(tx.dueDate).toLocaleDateString()})
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="font-semibold text-sm">
                      {formatCurrency(tx.expense > 0 ? tx.expense : tx.income)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="bg-muted p-3 rounded-full mb-3">
                  <Bell className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">No pending reminders</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 md:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>{t.recentActivity}</CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                        {tx.income > 0 ? (
                          <TrendingUp className="h-5 w-5 text-emerald-500" />
                        ) : (
                          <TrendingDown className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none">{tx.name}</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {tx.fileName} • {new Date(tx.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant="secondary" className="hidden md:inline-flex">
                        {getCategoryLabel(tx.category, t)}
                      </Badge>
                      <div
                        className={cn("font-medium text-right",
                          tx.income > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                        )}
                      >
                        {tx.income > 0 ? "+" : "-"}
                        {formatCurrency(tx.income > 0 ? tx.income : tx.expense)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-muted-foreground">{t.noRecentActivity}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
