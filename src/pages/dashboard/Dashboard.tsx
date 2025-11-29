import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { KPICard } from "@/components/dashboard/KPICard";
import { TrendingDown, TrendingUp, Wallet, ArrowRight, Plus, DollarSign, PiggyBank, Layers, Layers3, Wallet2, ClipboardList, Target, Info } from "lucide-react";
import { formatCurrency, formatDateShort } from "@/lib/format";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SavingsGoalCard from "@/components/savings/SavingsGoalCard";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid, Area, BarChart, Bar } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ExpenseForm from "@/components/forms/ExpenseForm";
import IncomeForm from "@/components/forms/IncomeForm";
import { useIsMobile } from "@/hooks/use-mobile";
import { Progress } from "@/components/ui/progress";
import { truncateText } from '@/lib/utils';

export default function Dashboard() {
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("EUR");
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [incomeDialogOpen, setIncomeDialogOpen] = useState(false);
  const [kpis, setKpis] = useState({
    monthExpenses: 0,
    monthIncome: 0,
    totalExpenses: 0,
    totalIncome: 0,
    balance: 0,
    monthSavings: 0,
  });
  const [recentIncomes, setRecentIncomes] = useState<any[]>([]);
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<any[]>([]);
  const [balanceTrend, setBalanceTrend] = useState<{ date: string; value: number }[]>([]);
  const [incomeExpenseTrend, setIncomeExpenseTrend] = useState<{ date: string; income: number; expense: number; savings: number }[]>([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [totalSavingsGlobal, setTotalSavingsGlobal] = useState(0);
  const [budgetsPreview, setBudgetsPreview] = useState<Array<{ id: string; name: string; date: string; amount: number; spent: number }>>([]);
  const [summaryCounts, setSummaryCounts] = useState({
    expenseCategories: 0,
    incomeCategories: 0,
    accounts: 0,
    budgets: 0,
    savingsGoals: 0,
    savingsAccounts: 0,
  });
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [userFirstName, setUserFirstName] = useState<string>("");
  const [userLastName, setUserLastName] = useState<string>("");

  const monthReportChartConfig = {
    revenus: {
      label: "Revenus",
      color: "hsl(var(--income))",
    },
    depenses: {
      label: "Dépenses",
      color: "hsl(var(--expense))",
    },
    epargne: {
      label: "Épargne",
      color: "hsl(var(--info))",
    },
  } satisfies ChartConfig;

  const incomeExpenseTrendConfig = {
    income: {
      label: "Revenus",
      color: "hsl(var(--income))",
    },
    expense: {
      label: "Dépenses",
      color: "hsl(var(--expense))",
    },
    savings: {
      label: "Épargne",
      color: "hsl(var(--info))",
    },
  } satisfies ChartConfig;

  // Custom label to draw percentage on each pie slice
  const renderPercentLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (!percent || percent <= 0) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill="#ffffff"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: isMobile ? 12 : 14, fontWeight: 700, filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.5))" }}
      >
        {`${Math.round(percent * 100)}%`}
      </text>
    );
  };

  // Custom tooltip formatter with color indicator
  const monthReportTooltipFormatter = (value: any, name: string) => {
    const config = monthReportChartConfig[name as keyof typeof monthReportChartConfig];
    const indicatorColor = config?.color || "hsl(var(--muted-foreground))";
    
    return (
      <div className="flex items-center gap-2">
        <div
          className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
          style={{
            backgroundColor: indicatorColor,
          }}
        />
        <span className="font-mono font-medium tabular-nums text-foreground">
          {formatCurrency(Number(value), currency)}
        </span>
      </div>
    );
  };

  // Custom tooltip formatter for income/expense trend
  const incomeExpenseTrendTooltipFormatter = (value: any, name: string) => {
    const config = incomeExpenseTrendConfig[name as keyof typeof incomeExpenseTrendConfig];
    const indicatorColor = config?.color || "hsl(var(--muted-foreground))";
    
    return (
      <div className="flex items-center gap-2">
        <div
          className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
          style={{
            backgroundColor: indicatorColor,
          }}
        />
        <span className="font-mono font-medium tabular-nums text-foreground">
          {formatCurrency(Number(value), currency)}
        </span>
      </div>
    );
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Récupération de la devise de l'utilisateur
      const { data: profile } = await supabase
        .from("profiles")
        .select("currency, first_name, last_name")
        .eq("id", user.id)
        .single();

      if (profile) {
        setCurrency(profile.currency);
        setUserFirstName(profile.first_name || "");
        setUserLastName(profile.last_name || "");
      }

      // Date du premier jour du mois en cours
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Récupération des revenus
      const { data: incomeData } = await supabase
        .from("income")
        .select("amount, date")
        .eq("user_id", user.id);

      // Récupération des dépenses
      const { data: expensesData } = await supabase
        .from("expenses")
        .select("amount, date, category_id")
        .eq("user_id", user.id);

      // Calcul des KPIs
      const monthIncome = incomeData
        ?.filter(item => new Date(item.date) >= firstDayOfMonth)
        .reduce((sum, item) => sum + Number(item.amount), 0) || 0;

      const monthExpenses = expensesData
        ?.filter(item => new Date(item.date) >= firstDayOfMonth)
        .reduce((sum, item) => sum + Number(item.amount), 0) || 0;

      const totalIncome = incomeData
        ?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;

      const totalExpenses = expensesData
        ?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;

      // Récupération des frais de transfert
      const { data: transfersData } = await supabase
        .from("transfers")
        .select("fee")
        .eq("user_id", user.id);

      const totalTransferFees = (transfersData || [])
        .reduce((sum, t) => sum + Number(t.fee || 0), 0);

      // Balance = Revenus - Dépenses - Frais de transfert
      const balance = totalIncome - totalExpenses - totalTransferFees;

      // Calcul de l'épargne du mois 
      // (dépôts vers comptes d'épargne + contributions aux objectifs)
      const { data: monthSavingsTx } = await supabase
        .from("savings_transactions")
        .select("amount, date, type")
        .eq("user_id", user.id)
        .gte("date", firstDayOfMonth.toISOString());

      const monthSavingsFromTx = (monthSavingsTx || [])
        .filter((t: any) => t.type === "deposit")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const { data: monthSavingsContrib } = await supabase
        .from("savings_goal_contributions")
        .select("amount, date")
        .eq("user_id", user.id)
        .gte("date", firstDayOfMonth.toISOString());

      const monthSavingsFromContrib = (monthSavingsContrib || [])
        .reduce((sum, c) => sum + Number(c.amount), 0);

      const monthSavings = monthSavingsFromTx + monthSavingsFromContrib;

      setKpis({
        monthExpenses,
        monthIncome,
        totalExpenses,
        totalIncome,
        balance,
        monthSavings,
      });

      // Calcul de la tendance du solde sur 30 jours (cumul des nets quotidiens)
      const days = 30;
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - (days - 1));

      // Indexer les revenus/dépenses/épargne par jour (YYYY-MM-DD)
      const formatYmd = (d: Date) => d.toISOString().slice(0, 10);
      const incomeByDay = new Map<string, number>();
      const expenseByDay = new Map<string, number>();
      const savingsByDay = new Map<string, number>();

      (incomeData || []).forEach((i) => {
        const key = formatYmd(new Date(i.date));
        incomeByDay.set(key, (incomeByDay.get(key) || 0) + Number(i.amount));
      });

      (expensesData || []).forEach((e) => {
        const key = formatYmd(new Date(e.date));
        expenseByDay.set(key, (expenseByDay.get(key) || 0) + Number(e.amount));
      });

      // Récupération des dépôts vers l'épargne (mouvements internes vers comptes d'épargne)
      const { data: savingsTx } = await supabase
        .from("savings_transactions")
        .select("amount, date, type")
        .eq("user_id", user.id);

      (savingsTx || [])
        .filter((t: any) => t.type === "deposit")
        .forEach((t: any) => {
          const key = formatYmd(new Date(t.date));
          savingsByDay.set(key, (savingsByDay.get(key) || 0) + Number(t.amount));
        });

      // Ajouter aussi les contributions aux objectifs d'épargne (si utilisées)
      const { data: savingsContrib } = await supabase
        .from("savings_goal_contributions")
        .select("amount, date")
        .eq("user_id", user.id);

      (savingsContrib || []).forEach((s: any) => {
        const key = formatYmd(new Date(s.date));
        savingsByDay.set(key, (savingsByDay.get(key) || 0) + Number(s.amount));
      });

      const series: { date: string; value: number }[] = [];
      const incomeExpenseSeries: { date: string; income: number; expense: number; savings: number }[] = [];
      let cumulative = 0;
      for (let i = 0; i < days; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        const key = formatYmd(d);
        const net = (incomeByDay.get(key) || 0) - (expenseByDay.get(key) || 0);
        cumulative += net;
        series.push({ date: key, value: cumulative });
        incomeExpenseSeries.push({
          date: key,
          income: incomeByDay.get(key) || 0,
          expense: expenseByDay.get(key) || 0,
          savings: savingsByDay.get(key) || 0,
        });
      }

      setBalanceTrend(series);
      setIncomeExpenseTrend(incomeExpenseSeries);

      // Récupération des 5 derniers revenus
      const { data: recentIncomesData } = await supabase
        .from("income")
        .select("id, title, date, amount, accounts(name)")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(5);

      if (recentIncomesData) {
        setRecentIncomes(recentIncomesData);
      }

      // Récupération des 5 dernières dépenses
      const { data: recentExpensesData } = await supabase
        .from("expenses")
        .select("id, title, date, amount, accounts(name)")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(5);

      if (recentExpensesData) {
        setRecentExpenses(recentExpensesData);
      }

      // Récupération des comptes
      const { data: accountsData } = await supabase
        .from("accounts")
        .select("id, name, balance")
        .eq("user_id", user.id)
        .order("name")
        .limit(6);

      if (accountsData) {
        setAccounts(accountsData);
      }

      // Récupération des budgets du mois en cours (max 3)
      const { data: budgetsData } = await supabase
        .from("budgets")
        .select(`id, category_id, date, amount, categories ( name )`)
        .eq("user_id", user.id)
        .order("date", { ascending: false });

      if (budgetsData) {
        // Filtrer seulement les budgets du mois en cours
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        const currentMonthBudgets = budgetsData.filter((b: any) => {
          const budgetDate = new Date(b.date);
          return budgetDate.getMonth() === currentMonth && 
                 budgetDate.getFullYear() === currentYear;
        }).slice(0, 3); // Limiter à 3 budgets
        
        const preview = currentMonthBudgets.map((b: any) => {
          const budgetDate = new Date(b.date);
          const month = budgetDate.getMonth();
          const year = budgetDate.getFullYear();
          const spent = (expensesData || [])
            .filter((e: any) => {
              const d = new Date(e.date);
              return e.category_id === b.category_id && d.getMonth() === month && d.getFullYear() === year;
            })
            .reduce((sum: number, e: any) => sum + Number(e.amount), 0);
          return {
            id: b.id,
            name: b.categories?.name || "-",
            date: b.date,
            amount: Number(b.amount),
            spent,
          };
        });
        setBudgetsPreview(preview);
      }

      // Récupération des objectifs d'épargne (3 premiers)
      const { data: goalsData } = await supabase
        .from("savings_goals")
        .select("*")
        .eq("user_id", user.id)
        .order("deadline", { ascending: true })
        .limit(3);

      if (goalsData) {
        setSavingsGoals(goalsData);
        const savingsSum = goalsData.reduce((sum, g: any) => sum + Number(g.current_amount || 0), 0);
        setTotalSavings(savingsSum);
      }

      // Calcul du total global d'épargne: soldes de tous les comptes d'épargne + montants actuels de tous les objectifs
      const [allSavingsAccounts, allSavingsGoals] = await Promise.all([
        supabase.from("savings_accounts").select("balance").eq("user_id", user.id),
        supabase.from("savings_goals").select("current_amount").eq("user_id", user.id),
      ]);

      const totalAccounts = (allSavingsAccounts.data || []).reduce((sum: number, a: any) => sum + Number(a.balance || 0), 0);
      const totalGoalsAll = (allSavingsGoals.data || []).reduce((sum: number, g: any) => sum + Number(g.current_amount || 0), 0);
      setTotalSavingsGlobal(totalAccounts + totalGoalsAll);

      const [expenseCatCount, incomeCatCount, userAccountsCount, budgetsCount, goalsCount, savingsAccountsCount] = await Promise.all([
        supabase
          .from("categories")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("type", "expense"),
        supabase
          .from("categories")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("type", "income"),
        supabase
          .from("accounts")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("budgets")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("savings_goals")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("savings_accounts")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
      ]);

      setSummaryCounts({
        expenseCategories: expenseCatCount.count || 0,
        incomeCategories: incomeCatCount.count || 0,
        accounts: userAccountsCount.count || 0,
        budgets: budgetsCount.count || 0,
        savingsGoals: goalsCount.count || 0,
        savingsAccounts: savingsAccountsCount.count || 0,
      });
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const summaryStats = [
    {
      title: "Catégories dépenses",
      value: summaryCounts.expenseCategories.toString(),
      icon: Layers,
      variant: "expense" as const,
      description: "Source de dépenses déclarées",
    },
    {
      title: "Catégories revenus",
      value: summaryCounts.incomeCategories.toString(),
      icon: Layers3,
      variant: "income" as const,
      description: "Sources de revenus déclarées",
    },
    {
      title: "Comptes",
      value: summaryCounts.accounts.toString(),
      icon: Wallet2,
      variant: "accounts" as const,
      description: "Tous vos comptes financiers",
    },
    {
      title: "Budgets",
      value: summaryCounts.budgets.toString(),
      icon: ClipboardList,
      variant: "budgets" as const,
      description: "Budgets actifs",
    },
    {
      title: "Objectifs d'épargne",
      value: summaryCounts.savingsGoals.toString(),
      icon: Target,
      variant: "goals" as const,
      description: "Objectifs suivis",
    },
    {
      title: "Comptes d'épargne",
      value: summaryCounts.savingsAccounts.toString(),
      icon: PiggyBank,
      variant: "savings" as const,
      description: "Comptes d'épargne enregistrés",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            {userFirstName ? `Welcome ${userFirstName} 👋` : "Tableau de bord"}
          </h1>
          <p className="text-muted-foreground">Vue d'ensemble de vos finances</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={() => setExpenseDialogOpen(true)}
            variant="destructive"
            className="flex items-center gap-2"
          >
            <TrendingDown className="h-5 w-5" />
            <span className="sm:hidden text-sm font-semibold">Dépense</span>
            <span className="hidden sm:inline">Ajouter une dépense</span>
          </Button>
          <Button 
            onClick={() => setIncomeDialogOpen(true)}
            className="flex items-center gap-2 bg-income hover:bg-income/90"
          >
            <TrendingUp className="h-5 w-5" />
            <span className="sm:hidden text-sm font-semibold">Revenu</span>
            <span className="hidden sm:inline">Ajouter un revenu</span>
          </Button>
          <Button
            variant="outline"
            className="flex items-center gap-2 bg-sidebar-accent"
            onClick={() => setSummaryModalOpen(true)}
          >
            <Info className="h-5 w-5" />
            <span className="hidden sm:inline">Résumé global</span>
          </Button>
        </div>
      </div>

      {isMobile ? (
        <Sheet open={summaryModalOpen} onOpenChange={setSummaryModalOpen}>
          <SheetContent
            side="bottom"
            className="h-auto max-h-[85vh] rounded-t-2xl p-0"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <div className="flex flex-col">
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
              </div>
              <div className="px-6 pb-4 flex-shrink-0">
                <SheetHeader>
                  <SheetTitle>Résumé global</SheetTitle>
                </SheetHeader>
              </div>
              <div className="px-6 pb-6 max-h-[65vh] overflow-y-auto">
                <div className="grid gap-3 sm:grid-cols-2">
                  {summaryStats.map((stat) => (
                    <KPICard
                      key={stat.title}
                      title={stat.title}
                      value={stat.value}
                      icon={stat.icon}
                      variant={stat.variant}
                      description={stat.description}
                    />
                  ))}
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={summaryModalOpen} onOpenChange={setSummaryModalOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Résumé global</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {summaryStats.map((stat) => (
                <KPICard
                  key={stat.title}
                  title={stat.title}
                  value={stat.value}
                  icon={stat.icon}
                  variant={stat.variant}
                  description={stat.description}
                />
              ))}
            </div>
          </DialogContent>
        </Dialog>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-4 md:grid-cols-2">
          <KPICard
            title="Dépenses du mois"
            value={formatCurrency(kpis.monthExpenses, currency)}
            icon={TrendingDown}
            variant="expense"
            description="Mois en cours"
          />
          <KPICard
            title="Revenus du mois"
            value={formatCurrency(kpis.monthIncome, currency)}
            icon={TrendingUp}
            variant="income"
            description="Mois en cours"
          />
          <KPICard
            title="Épargne du mois"
            value={formatCurrency(kpis.monthSavings, currency)}
            icon={PiggyBank}
            variant="info"
            description="Mois en cours"
          />
          <KPICard
            title="Total dépenses"
            value={formatCurrency(kpis.totalExpenses, currency)}
            icon={TrendingDown}
            variant="expense"
            description="Toutes périodes"
          />
          <KPICard
            title="Total revenus"
            value={formatCurrency(kpis.totalIncome, currency)}
            icon={TrendingUp}
            variant="income"
            description="Toutes périodes"
          />
          <KPICard
            title="Total Épargne"
            value={formatCurrency(totalSavingsGlobal, currency)}
            icon={PiggyBank}
            variant="info"
            description="Comptes + Objectifs"
          />
        </div>

        <Card className="bg-gradient-to-br from-income/10 to-income/5 border-income/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-income" />
              Solde Global
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-income">
              {formatCurrency(kpis.balance, currency)}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {kpis.balance >= 0 ? "Situation positive" : "Situation négative"}
            </p>
            {balanceTrend.length > 1 && (
              <div className="mt-4 h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={balanceTrend} margin={{ top: 0, right: 6, bottom: 0, left: 6 }}>
                    <XAxis dataKey="date" hide />
                    <YAxis hide domain={["auto", "auto"]} />
                    <Tooltip
                      cursor={{ stroke: "hsl(var(--income))", strokeOpacity: 0.15, strokeWidth: 2 }}
                      formatter={(v: number) => formatCurrency(v as number, currency)}
                      labelFormatter={(l) => l}
                      wrapperStyle={{ outline: "none", boxShadow: "none" }}
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }}
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--income))" strokeWidth={2} dot={false} activeDot={false} strokeLinecap="round" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            
            {/* Messages et conseils dynamiques */}
            <div className="mt-6 space-y-3">
              {kpis.monthIncome > 0 && kpis.monthExpenses > 0 && (
                <div className="p-3 rounded-lg bg-ring/50 border border-ring">
                  <p className="text-xs font-medium text-muted-foreground mb-1">📊 Ce mois</p>
                  <p className="text-sm">
                    {kpis.monthIncome > kpis.monthExpenses ? (
                      <>
                        <span className="text-income font-semibold">Excédent de {formatCurrency(kpis.monthIncome - kpis.monthExpenses, currency)}</span>
                        <span className="text-muted-foreground"> • Continuez comme ça !</span>
                      </>
                    ) : kpis.monthIncome < kpis.monthExpenses ? (
                      <>
                        <span className="text-expense font-semibold">Déficit de {formatCurrency(kpis.monthExpenses - kpis.monthIncome, currency)}</span>
                        <span className="text-muted-foreground"> • Attention aux dépenses</span>
                      </>
                    ) : (
                      <span className="text-muted-foreground">Revenus = Dépenses • Équilibre parfait</span>
                    )}
                  </p>
                </div>
              )}
              
              {kpis.monthSavings > 0 && kpis.monthIncome > 0 && (
                <div className="p-3 rounded-lg bg-info/10 border border-info/20">
                  <p className="text-xs font-medium text-info mb-1">💰 Taux d'épargne</p>
                  <p className="text-sm">
                    <span className="text-info font-semibold">{Math.round((kpis.monthSavings / kpis.monthIncome) * 100)}%</span>
                    <span className="text-muted-foreground"> de vos revenus épargnés</span>
                  </p>
                </div>
              )}
              
              {kpis.balance < 0 && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <p className="text-xs font-medium text-destructive mb-1">⚠️ Conseil</p>
                  <p className="text-sm text-muted-foreground">
                    Réduisez vos dépenses ou augmentez vos revenus pour améliorer votre situation
                  </p>
                </div>
              )}
              
              {kpis.balance > 0 && kpis.monthSavings === 0 && kpis.monthIncome > 0 && (
                <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
                  <p className="text-xs font-medium text-warning mb-1">💡 Suggestion</p>
                  <p className="text-sm text-muted-foreground">
                    Pensez à épargner une partie de vos revenus pour vos projets futurs
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-income">5 Derniers Revenus</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-income/20 bg-gradient-to-br from-income/5 to-income/10">
                    <TableHead className="whitespace-nowrap">Titre</TableHead>
                    <TableHead className="whitespace-nowrap">Date</TableHead>
                    <TableHead className="whitespace-nowrap">Compte</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Montant</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentIncomes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Aucun revenu disponible
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentIncomes.map((income) => (
                      <TableRow key={income.id}>
                        <TableCell className="font-medium whitespace-nowrap">{truncateText(income.title, 30)}</TableCell>
                        <TableCell className="whitespace-nowrap">{formatDateShort(income.date)}</TableCell>
                        <TableCell className="whitespace-nowrap">{income.accounts?.name || "N/A"}</TableCell>
                        <TableCell className="text-right font-semibold text-income whitespace-nowrap">
                          {formatCurrency(income.amount, currency)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-income/20 py-3">
            <Link to="/dashboard/income">
              <Button variant="ghost" size="sm" className="gap-2 text-income hover:text-income/80">
                Voir tout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-expense">5 Dernières Dépenses</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-expense/20 bg-gradient-to-br from-expense/5 to-expense/10">
                    <TableHead className="whitespace-nowrap">Titre</TableHead>
                    <TableHead className="whitespace-nowrap">Date</TableHead>
                    <TableHead className="whitespace-nowrap">Compte</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Montant</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentExpenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Aucune dépense disponible
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentExpenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell className="font-medium whitespace-nowrap">{truncateText(expense.title, 30)}</TableCell>
                        <TableCell className="whitespace-nowrap">{formatDateShort(expense.date)}</TableCell>
                        <TableCell className="whitespace-nowrap">{expense.accounts?.name || "N/A"}</TableCell>
                        <TableCell className="text-right font-semibold text-expense whitespace-nowrap">
                          {formatCurrency(expense.amount, currency)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-expense/20 py-3">
            <Link to="/dashboard/expenses">
              <Button variant="ghost" size="sm" className="gap-2 text-expense hover:text-expense/80">
                Voir tout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Solde des Comptes</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Nom du compte</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Montant disponible</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {accounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-8 text-muted-foreground">
                        Aucun compte disponible
                      </TableCell>
                    </TableRow>
                  ) : (
                    accounts.map((account) => (
                      <TableRow key={account.id}>
                        <TableCell className="font-medium whitespace-nowrap">{account.name}</TableCell>
                        <TableCell className={`text-right font-semibold whitespace-nowrap ${Number(account.balance) >= 0 ? 'text-income' : 'text-expense'}`}>
                          {formatCurrency(Number(account.balance), currency)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-border/50 py-3">
            <Link to="/dashboard/accounts">
              <Button variant="ghost" size="sm" className="gap-2">
                Voir tous les comptes
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col min-h-[400px]">
          <CardHeader>
            <CardTitle>Dépenses vs Revenus vs Epargne (Total)</CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {incomeExpenseTrend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                Aucune donnée disponible
              </div>
            ) : (
              <ChartContainer config={incomeExpenseTrendConfig} className="h-full w-full">
                <LineChart
                  accessibilityLayer
                  data={incomeExpenseTrend}
                  margin={{ left: 12, right: 12, top: 12, bottom: 12 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(d) => d.slice(5)}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        formatter={incomeExpenseTrendTooltipFormatter}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Line
                    dataKey="income"
                    type="monotone"
                    stroke="var(--color-income)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    dataKey="expense"
                    type="monotone"
                    stroke="var(--color-expense)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    dataKey="savings"
                    type="monotone"
                    stroke="var(--color-savings)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

        <Card>
          <CardHeader>
            <CardTitle>Rapport du Mois en Cours</CardTitle>
          </CardHeader>
          <CardContent>
            {kpis.monthIncome === 0 && kpis.monthExpenses === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                Aucune donnée pour ce mois
              </div>
            ) : (
              <ChartContainer config={monthReportChartConfig} className="h-[300px] w-full">
                <BarChart
                  accessibilityLayer
                  data={[{ name: "Mois", revenus: kpis.monthIncome, depenses: kpis.monthExpenses, epargne: totalSavingsGlobal }]}
                  margin={{ top: 12, right: 12, bottom: 0, left: 0 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        formatter={monthReportTooltipFormatter}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Bar dataKey="revenus" fill="var(--color-revenus)" radius={8} />
                  <Bar dataKey="depenses" fill="var(--color-depenses)" radius={8} />
                  <Bar dataKey="epargne" fill="var(--color-epargne)" radius={8} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

      {/* Budgets (aperçu) — cartes sur mobile, tableau sur desktop */}
      <Card className="rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Budgets</CardTitle>
          <Link to="/dashboard/budget">
            <Button variant="ghost" size="sm" className="gap-2">
              Voir tous
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {budgetsPreview.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">Aucun budget disponible</div>
          ) : (
            isMobile ? (
              <div className="grid gap-4">
                {budgetsPreview.map((b) => {
                  const percentage = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0;
                  const isOver = b.spent > b.amount;
                  return (
                    <Card key={b.id} className="rounded-xl">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">{b.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {new Date(b.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                        </p>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Dépensé</span>
                          <span className={isOver ? "text-destructive font-semibold" : "font-medium"}>
                            {formatCurrency(b.spent, currency)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Budget</span>
                          <span className="font-medium">{formatCurrency(b.amount, currency)}</span>
                        </div>
                        <Progress value={percentage} className={isOver ? "[&>*]:bg-destructive" : ""} />
                        <div className="flex items-center justify-between text-xs">
                          <span className={isOver ? "text-destructive" : "text-muted-foreground"}>
                            {Math.round((b.spent / (b.amount || 1)) * 100)}% utilisé
                          </span>
                          <span className={isOver ? "text-destructive font-medium" : "text-muted-foreground"}>
                            {isOver ? "Dépassé" : `Reste ${formatCurrency(b.amount - b.spent, currency)}`}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Mois</TableHead>
                      <TableHead className="text-right">Dépensé</TableHead>
                      <TableHead className="text-right">Budget</TableHead>
                      <TableHead>Progression</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {budgetsPreview.map((b) => {
                      const percentage = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0;
                      const isOver = b.spent > b.amount;
                      return (
                        <TableRow key={b.id}>
                          <TableCell className="font-medium">{b.name}</TableCell>
                          <TableCell>
                            {new Date(b.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                          </TableCell>
                          <TableCell className={`text-right ${isOver ? 'text-destructive font-semibold' : ''}`}>
                            {formatCurrency(b.spent, currency)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(b.amount, currency)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3 min-w-[160px]">
                              <Progress value={percentage} className={`flex-1 ${isOver ? '[&>*]:bg-destructive' : ''}`} />
                              <span className={`text-xs ${isOver ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>{Math.round((b.spent / (b.amount || 1)) * 100)}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )
          )}
        </CardContent>
      </Card>

      {/* Objectifs d'épargne */}
      {savingsGoals.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Objectifs</CardTitle>
            <Link to="/dashboard/savings-goals">
              <Button variant="ghost" size="sm" className="gap-2">
                Voir tout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isMobile ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savingsGoals.map((goal) => (
                  <SavingsGoalCard
                    key={goal.id}
                    name={goal.name}
                    targetAmount={goal.target_amount}
                    currentAmount={goal.current_amount}
                    deadline={goal.deadline}
                    currency={currency}
                  />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Objectif</TableHead>
                      <TableHead>Échéance</TableHead>
                      <TableHead className="text-right">Actuel</TableHead>
                      <TableHead className="text-right">Cible</TableHead>
                      <TableHead>Progression</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {savingsGoals.map((goal) => {
                      const target = Number(goal.target_amount) || 0;
                      const current = Number(goal.current_amount) || 0;
                      const percent = target > 0 ? Math.min((current / target) * 100, 100) : 0;
                      const deadline = goal.deadline ? new Date(goal.deadline).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }) : '-';
                      return (
                        <TableRow key={goal.id}>
                          <TableCell className="font-medium">{goal.name}</TableCell>
                          <TableCell>{deadline}</TableCell>
                          <TableCell className="text-right">{formatCurrency(current, currency)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(target, currency)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3 min-w-[160px]">
                              <Progress value={percent} className="flex-1" />
                              <span className="text-xs text-muted-foreground">{Math.round(percent)}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isMobile ? (
        <>
          <Sheet open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
            <SheetContent
              side="bottom"
              className="h-[90vh] rounded-t-2xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <div className="flex flex-col h-full">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Ajouter une dépense</h2>
                </div>
                <div className="flex-1 overflow-y-auto px-6">
                  <ExpenseForm onSuccess={() => {
                    setExpenseDialogOpen(false);
                    fetchDashboardData();
                  }} />
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Sheet open={incomeDialogOpen} onOpenChange={setIncomeDialogOpen}>
            <SheetContent
              side="bottom"
              className="h-[90vh] rounded-t-2xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <div className="flex flex-col h-full">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Ajouter un revenu</h2>
                </div>
                <div className="flex-1 overflow-y-auto px-6">
                  <IncomeForm onSuccess={() => {
                    setIncomeDialogOpen(false);
                    fetchDashboardData();
                  }} />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </>
      ) : (
        <>
          <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Ajouter une dépense</DialogTitle>
              </DialogHeader>
              <ExpenseForm onSuccess={() => {
                setExpenseDialogOpen(false);
                fetchDashboardData();
              }} />
            </DialogContent>
          </Dialog>

          <Dialog open={incomeDialogOpen} onOpenChange={setIncomeDialogOpen}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Ajouter un revenu</DialogTitle>
              </DialogHeader>
              <IncomeForm onSuccess={() => {
                setIncomeDialogOpen(false);
                fetchDashboardData();
              }} />
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
