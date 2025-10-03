import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { KPICard } from "@/components/dashboard/KPICard";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { formatCurrency, formatDateShort } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";

import { Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("EUR");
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
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground">Vue d'ensemble de vos finances</p>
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
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-income">10 Derniers Revenus</CardTitle>
          </CardHeader>
          <CardContent>
            {recentIncomes.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucun revenu disponible</p>
            ) : (
              <ScrollArea className="h-[400px] w-full">
                <div className="min-w-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Titre</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Compte</TableHead>
                        <TableHead className="text-right">Montant</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentIncomes.map((income) => (
                        <TableRow key={income.id}>
                          <TableCell className="font-medium">{income.title}</TableCell>
                          <TableCell>{formatDateShort(income.date)}</TableCell>
                          <TableCell>{income.accounts?.name || "N/A"}</TableCell>
                          <TableCell className="text-right font-semibold text-income">
                            {formatCurrency(income.amount, currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-expense">10 Dernières Dépenses</CardTitle>
          </CardHeader>
          <CardContent>
            {recentExpenses.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucune dépense disponible</p>
            ) : (
              <ScrollArea className="h-[400px] w-full">
                <div className="min-w-[600px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Titre</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Compte</TableHead>
                        <TableHead className="text-right">Montant</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentExpenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell className="font-medium">{expense.title}</TableCell>
                          <TableCell>{formatDateShort(expense.date)}</TableCell>
                          <TableCell>{expense.accounts?.name || "N/A"}</TableCell>
                          <TableCell className="text-right font-semibold text-expense">
                            {formatCurrency(expense.amount, currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Solde des Comptes</CardTitle>
          </CardHeader>
          <CardContent>
            {accounts.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucun compte disponible</p>
            ) : (
              <ScrollArea className="h-[300px] w-full">
                <div className="min-w-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nom du compte</TableHead>
                        <TableHead className="text-right">Montant disponible</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {accounts.map((account) => (
                        <TableRow key={account.id}>
                          <TableCell className="font-medium">{account.name}</TableCell>
                          <TableCell className={`text-right font-semibold ${Number(account.balance) >= 0 ? 'text-income' : 'text-expense'}`}>
                            {formatCurrency(Number(account.balance), currency)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </ScrollArea>
            )}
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
    </div>
  );
}
