import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/format";

export default function IncomeVsExpense() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [userCurrency, setUserCurrency] = useState("EUR");

  useEffect(() => {
    checkAuth();
    fetchUserProfile();
    fetchData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth/login");
    }
  };

  const fetchUserProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("currency")
        .eq("id", user.id)
        .single();
      if (profile) {
        setUserCurrency(profile.currency);
      }
    }
  };

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch total income
    const { data: incomeData, error: incomeError } = await supabase
      .from("income")
      .select("amount")
      .eq("user_id", user.id);

    if (incomeError) {
      toast.error("Erreur lors du chargement des revenus");
    } else {
      const total = incomeData?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;
      setTotalIncome(total);
    }

    // Fetch total expenses
    const { data: expenseData, error: expenseError } = await supabase
      .from("expenses")
      .select("amount")
      .eq("user_id", user.id);

    if (expenseError) {
      toast.error("Erreur lors du chargement des dépenses");
    } else {
      const total = expenseData?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;
      setTotalExpense(total);
    }

    setLoading(false);
  };

  const chartData = [
    { name: "Revenus", value: totalIncome, color: "hsl(var(--income))" },
    { name: "Dépenses", value: totalExpense, color: "hsl(var(--expense))" },
  ];

  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Revenus vs Dépenses</h1>
        <p className="text-muted-foreground">Vue d'ensemble de vos finances</p>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Skeleton pour Statistiques Globales */}
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Statistiques Globales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-income/10 p-4">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-8 w-40" />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-expense/10 p-4">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-8 w-40" />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-muted/50 p-4">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-8 w-40" />
              </div>
            </CardContent>
          </Card>

          {/* Skeleton pour Répartition */}
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Répartition</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex h-[300px] items-center justify-center">
                <div className="space-y-4 text-center">
                  <Skeleton className="h-48 w-48 rounded-full mx-auto" />
                  <div className="flex justify-center gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Statistiques Globales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-income/10 p-4">
                <span className="font-medium text-income">Total Revenus</span>
                <span className="text-2xl font-bold text-income">
                  {formatCurrency(totalIncome, userCurrency)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-expense/10 p-4">
                <span className="font-medium text-expense">Total Dépenses</span>
                <span className="text-2xl font-bold text-expense">
                  {formatCurrency(totalExpense, userCurrency)}
                </span>
              </div>
              <div className={`flex items-center justify-between rounded-xl p-4 ${balance >= 0 ? 'bg-income/10' : 'bg-expense/10'}`}>
                <span className={`font-medium ${balance >= 0 ? 'text-income' : 'text-expense'}`}>
                  Solde
                </span>
                <span className={`text-2xl font-bold ${balance >= 0 ? 'text-income' : 'text-expense'}`}>
                  {formatCurrency(balance, userCurrency)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Répartition</CardTitle>
            </CardHeader>
            <CardContent>
              {totalIncome === 0 && totalExpense === 0 ? (
                <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                  Aucune donnée disponible
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value, userCurrency)}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
