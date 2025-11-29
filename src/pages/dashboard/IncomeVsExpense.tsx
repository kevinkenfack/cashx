import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { PieChart, Pie, Cell, Label } from "recharts";
import { formatCurrency } from "@/lib/format";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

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
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth/login");
    }
  };

  const fetchUserProfile = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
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
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch total income
    const { data: incomeData, error: incomeError } = await supabase
      .from("income")
      .select("amount")
      .eq("user_id", user.id);

    if (incomeError) {
      toast.error("Erreur lors du chargement des revenus");
    } else {
      const total =
        incomeData?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;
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
      const total =
        expenseData?.reduce((sum, item) => sum + Number(item.amount), 0) || 0;
      setTotalExpense(total);
    }

    setLoading(false);
  };

  const chartData = [
    { category: "revenus", value: totalIncome, fill: "var(--color-revenus)" },
    {
      category: "depenses",
      value: totalExpense,
      fill: "var(--color-depenses)",
    },
  ];

  const chartConfig = {
    value: {
      label: "Montant",
    },
    revenus: {
      label: "Revenus",
      color: "hsl(var(--income))",
    },
    depenses: {
      label: "Dépenses",
      color: "hsl(var(--expense))",
    },
  } satisfies ChartConfig;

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
              <div className="flex flex-col gap-3 rounded-xl bg-income/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton className="h-5 w-32 sm:w-40" />
                <Skeleton className="h-7 w-24 sm:w-32" />
              </div>
              <div className="flex flex-col gap-3 rounded-xl bg-expense/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton className="h-5 w-32 sm:w-40" />
                <Skeleton className="h-7 w-24 sm:w-32" />
              </div>
              <div className="flex flex-col gap-3 rounded-xl bg-muted/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton className="h-5 w-28 sm:w-36" />
                <Skeleton className="h-7 w-24 sm:w-32" />
              </div>
            </CardContent>
          </Card>

          {/* Skeleton pour Répartition */}
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Répartition</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex h-[260px] flex-col items-center justify-center gap-4 sm:h-[300px]">
                <Skeleton className="h-40 w-40 rounded-full sm:h-48 sm:w-48" />
                <div className="flex w-full flex-wrap items-center justify-center gap-3">
                  <Skeleton className="h-4 w-20 sm:w-24" />
                  <Skeleton className="h-4 w-20 sm:w-24" />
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
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 rounded-xl bg-income/10 p-4">
                <span className="font-medium text-income">Total Revenus</span>
                <span className="text-xl sm:text-2xl font-bold text-income">
                  {formatCurrency(totalIncome, userCurrency)}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 rounded-xl bg-expense/10 p-4">
                <span className="font-medium text-expense">Total Dépenses</span>
                <span className="text-xl sm:text-2xl font-bold text-expense">
                  {formatCurrency(totalExpense, userCurrency)}
                </span>
              </div>
              <div
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 rounded-xl p-4 ${
                  balance >= 0 ? "bg-income/10" : "bg-expense/10"
                }`}
              >
                <span
                  className={`font-medium ${
                    balance >= 0 ? "text-income" : "text-expense"
                  }`}
                >
                  Solde
                </span>
                <span
                  className={`text-xl sm:text-2xl font-bold ${
                    balance >= 0 ? "text-income" : "text-expense"
                  }`}
                >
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
                <ChartContainer
                  config={chartConfig}
                  className="mx-auto aspect-square max-h-[300px]"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          hideLabel
                          formatter={(value) =>
                            formatCurrency(Number(value), userCurrency)
                          }
                        />
                      }
                    />
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="category"
                      stroke="0"
                    />
                    <ChartLegend
                      content={<ChartLegendContent nameKey="category" />}
                      className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
                    />
                  </PieChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
