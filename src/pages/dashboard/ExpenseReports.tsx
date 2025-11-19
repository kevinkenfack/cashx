import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList } from "recharts";
import { formatCurrency } from "@/lib/format";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface Expense {
  id: string;
  title: string;
  date: string;
  amount: number;
  categories?: {
    name: string;
  };
}

const CategoryBarLabel = ({ x = 0, y = 0, height = 0, value }: { x?: number; y?: number; height?: number; value?: string }) => {
  if (value === undefined || value === null) return null;

  return (
    <text
      x={x + 8}
      y={y + height / 2}
      fill="hsl(var(--foreground))"
      fontSize={12}
      dominantBaseline="middle"
      textAnchor="start"
      style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
    >
      {value}
    </text>
  );
};

export default function ExpenseReports() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [userCurrency, setUserCurrency] = useState("EUR");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  useEffect(() => {
    checkAuth();
    fetchUserProfile();
    
    // Set default date range (current month)
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setStartDate(firstDay);
    setEndDate(lastDay);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      fetchExpenses();
    }
  }, [startDate, endDate]);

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

  const fetchExpenses = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !startDate || !endDate) return;

    // Format dates in local timezone to avoid UTC offset issues
    const formatLocalDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const { data, error } = await supabase
      .from("expenses")
      .select(`
        *,
        categories (
          name
        )
      `)
      .eq("user_id", user.id)
      .gte("date", formatLocalDate(startDate))
      .lte("date", formatLocalDate(endDate))
      .order("date", { ascending: true });

    if (error) {
      toast.error("Erreur lors du chargement des dépenses");
    } else {
      setExpenses(data || []);
    }
    setLoading(false);
  };

  const totalExpense = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  // Group by category
  const categoryData = expenses.reduce((acc, expense) => {
    const categoryName = expense.categories?.name || "Sans catégorie";
    if (!acc[categoryName]) {
      acc[categoryName] = 0;
    }
    acc[categoryName] += Number(expense.amount);
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryData)
    .map(([name, value]) => ({
      name,
      montant: value,
    }))
    .sort((a, b) => b.montant - a.montant);

  const chartConfig = {
    montant: {
      label: "Montant",
      color: "hsl(var(--expense))",
    },
  } satisfies ChartConfig;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Rapports de Dépenses</h1>
        <p className="text-muted-foreground">Analysez vos dépenses par période</p>
      </div>

      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>Filtres</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="startDate">Date de début</Label>
              <DatePicker
                id="startDate"
                date={startDate}
                onDateChange={setStartDate}
                placeholder="Sélectionner la date de début"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">Date de fin</Label>
              <DatePicker
                id="endDate"
                date={endDate}
                onDateChange={setEndDate}
                placeholder="Sélectionner la date de fin"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={fetchExpenses} className="rounded-xl w-full bg-expense hover:bg-expense/90">
                Appliquer
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Skeleton pour Résumé */}
            <Card className="rounded-xl">
              <CardHeader>
                <CardTitle>Résumé</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-expense/10 p-4">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-9 w-40" />
                </div>
                <div className="rounded-xl border p-4">
                  <Skeleton className="h-4 w-40 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <div className="rounded-xl border p-4">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-8 w-32" />
                </div>
              </CardContent>
            </Card>

            {/* Skeleton pour Graphique */}
            <Card className="rounded-xl">
              <CardHeader>
                <CardTitle>Par Catégorie</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] flex flex-col justify-around gap-2 py-4">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton 
                      key={i} 
                      className="h-8" 
                      style={{ width: `${Math.random() * 60 + 40}%` }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Skeleton pour Détails des Transactions */}
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Détails des Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border p-4">
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-48" />
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-20 rounded-full" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-24" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="rounded-xl">
              <CardHeader>
                <CardTitle>Résumé</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl bg-expense/10 p-4">
                  <div className="text-sm text-muted-foreground">Total des dépenses</div>
                  <div className="text-3xl font-bold text-expense">
                    {formatCurrency(totalExpense, userCurrency)}
                  </div>
                </div>
                <div className="rounded-xl border p-4">
                  <div className="text-sm text-muted-foreground">Nombre de transactions</div>
                  <div className="text-2xl font-bold">{expenses.length}</div>
                </div>
                <div className="rounded-xl border p-4">
                  <div className="text-sm text-muted-foreground">Dépense moyenne</div>
                  <div className="text-2xl font-bold">
                    {expenses.length > 0 ? formatCurrency(totalExpense / expenses.length, userCurrency) : formatCurrency(0, userCurrency)}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-xl overflow-hidden">
              <CardHeader>
                <CardTitle>Par Catégorie</CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length === 0 ? (
                  <div className="flex h-[250px] items-center justify-center text-muted-foreground">
                    Aucune donnée disponible
                  </div>
                ) : (
                  <div className="h-[300px] overflow-y-auto pr-2 app-sidebar-scroll">
                    <div style={{ height: `${Math.max(chartData.length * 56, 300)}px` }}>
                      <ChartContainer config={chartConfig} className="h-full w-full">
                        <BarChart
                          accessibilityLayer
                          data={chartData}
                          layout="vertical"
                          margin={{ left: 0, right: 0 }}
                        >
                          <CartesianGrid horizontal={false} />
                          <XAxis type="number" dataKey="montant" hide />
                          <YAxis
                            dataKey="name"
                            type="category"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            hide
                          />
                          <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel formatter={(value) => formatCurrency(Number(value), userCurrency)} />}
                          />
                          <Bar dataKey="montant" fill="var(--color-montant)" radius={5}>
                            <LabelList dataKey="name" content={<CategoryBarLabel />} />
                          </Bar>
                        </BarChart>
                      </ChartContainer>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Détails des Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {expenses.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Aucune dépense trouvée pour cette période
                </p>
              ) : (
                <div className="space-y-2">
                  {expenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium break-words">{expense.title}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          {expense.categories && (
                            <Badge variant="expense" className="whitespace-nowrap">
                              {expense.categories.name}
                            </Badge>
                          )}
                          <span>{new Date(expense.date).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <div className="font-semibold text-expense break-words">
                          {formatCurrency(expense.amount, userCurrency)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
