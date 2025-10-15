import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { KPICard } from "@/components/dashboard/KPICard";
import { TrendingDown, TrendingUp, Wallet, ArrowRight, Plus, DollarSign } from "lucide-react";
import { formatCurrency, formatDateShort } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SavingsGoalCard from "@/components/savings/SavingsGoalCard";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ExpenseForm from "@/components/forms/ExpenseForm";
import IncomeForm from "@/components/forms/IncomeForm";
import { useIsMobile } from "@/hooks/use-mobile";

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
  });
  const [recentIncomes, setRecentIncomes] = useState<any[]>([]);
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<any[]>([]);
  const [balanceTrend, setBalanceTrend] = useState<{ date: string; value: number }[]>([]);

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
        .select("currency")
        .eq("id", user.id)
        .single();

      if (profile) {
        setCurrency(profile.currency);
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
        .select("amount, date")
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

      const balance = totalIncome - totalExpenses;

      setKpis({
        monthExpenses,
        monthIncome,
        totalExpenses,
        totalIncome,
        balance,
      });

      // Calcul de la tendance du solde sur 30 jours (cumul des nets quotidiens)
      const days = 30;
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - (days - 1));

      // Indexer les revenus/dépenses par jour (YYYY-MM-DD)
      const formatYmd = (d: Date) => d.toISOString().slice(0, 10);
      const incomeByDay = new Map<string, number>();
      const expenseByDay = new Map<string, number>();

      (incomeData || []).forEach((i) => {
        const key = formatYmd(new Date(i.date));
        incomeByDay.set(key, (incomeByDay.get(key) || 0) + Number(i.amount));
      });

      (expensesData || []).forEach((e) => {
        const key = formatYmd(new Date(e.date));
        expenseByDay.set(key, (expenseByDay.get(key) || 0) + Number(e.amount));
      });

      const series: { date: string; value: number }[] = [];
      let cumulative = 0;
      for (let i = 0; i < days; i++) {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + i);
        const key = formatYmd(d);
        const net = (incomeByDay.get(key) || 0) - (expenseByDay.get(key) || 0);
        cumulative += net;
        series.push({ date: key, value: cumulative });
      }

      setBalanceTrend(series);

      // Récupération des 10 derniers revenus
      const { data: recentIncomesData } = await supabase
        .from("income")
        .select("id, title, date, amount, accounts(name)")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(10);

      if (recentIncomesData) {
        setRecentIncomes(recentIncomesData);
      }

      // Récupération des 10 dernières dépenses
      const { data: recentExpensesData } = await supabase
        .from("expenses")
        .select("id, title, date, amount, accounts(name)")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(10);

      if (recentExpensesData) {
        setRecentExpenses(recentExpensesData);
      }

      // Récupération des comptes
      const { data: accountsData } = await supabase
        .from("accounts")
        .select("id, name, balance")
        .eq("user_id", user.id)
        .order("name");

      if (accountsData) {
        setAccounts(accountsData);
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
      }
    } catch (error) {
      console.error("Erreur lors du chargement des données:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-income" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">Vue d'ensemble de vos finances</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => setExpenseDialogOpen(true)}
            variant="destructive"
            className="flex items-center gap-2"
          >
            <TrendingDown className="h-5 w-5" />
            <span className="hidden sm:inline">Ajouter une dépense</span>
          </Button>
          <Button 
            onClick={() => setIncomeDialogOpen(true)}
            className="flex items-center gap-2 bg-income hover:bg-income/90"
          >
            <TrendingUp className="h-5 w-5" />
            <span className="hidden sm:inline">Ajouter un revenu</span>
          </Button>
        </div>
      </div>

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
                      formatter={(v: number) => formatCurrency(v as number, currency)}
                      labelFormatter={(l) => l}
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--income))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-income">10 Derniers Revenus</CardTitle>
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
                        <TableCell className="font-medium whitespace-nowrap">{income.title}</TableCell>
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
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-expense">10 Dernières Dépenses</CardTitle>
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
                        <TableCell className="font-medium whitespace-nowrap">{expense.title}</TableCell>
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
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dépenses vs Revenus (Total)</CardTitle>
          </CardHeader>
          <CardContent>
            {kpis.totalIncome === 0 && kpis.totalExpenses === 0 ? (
              <div className="flex h-[250px] items-center justify-center text-muted-foreground">
                Aucune donnée disponible
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Revenus", value: kpis.totalIncome, color: "hsl(var(--income))" },
                      { name: "Dépenses", value: kpis.totalExpenses, color: "hsl(var(--expense))" },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="hsl(var(--income))" />
                    <Cell fill="hsl(var(--expense))" />
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value, currency)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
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
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Revenus du mois", value: kpis.monthIncome, color: "hsl(var(--income))" },
                    { name: "Dépenses du mois", value: kpis.monthExpenses, color: "hsl(var(--expense))" },
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="hsl(var(--income))" />
                  <Cell fill="hsl(var(--expense))" />
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value, currency)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Objectifs d'épargne */}
      {savingsGoals.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Objectifs d'épargne</CardTitle>
            <Link to="/dashboard/savings-goals">
              <Button variant="ghost" size="sm" className="gap-2">
                Voir tout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      )}

      {isMobile ? (
        <>
          <Sheet open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
            <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl p-0">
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
            <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl p-0">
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
