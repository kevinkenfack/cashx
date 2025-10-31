import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { formatCurrency } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter } from "lucide-react";

interface Expense {
  id: string;
  title: string;
  date: string;
  amount: number;
  categories?: {
    name: string;
  };
}

export default function ExpenseCalendar() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [userCurrency, setUserCurrency] = useState("EUR");
  const [rangeFilter, setRangeFilter] = useState<string>("this_month");
  const [viewMode, setViewMode] = useState<"range" | "date">("range");

  useEffect(() => {
    checkAuth();
    fetchUserProfile();
    fetchExpenses();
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

  const fetchExpenses = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("expenses")
      .select(`
        *,
        categories (
          name
        )
      `)
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      toast.error("Erreur lors du chargement des dépenses");
    } else {
      setExpenses(data || []);
    }
    setLoading(false);
  };

  const toYmdLocal = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getExpensesForDate = (date: Date) => {
    const dateStr = toYmdLocal(date);
    return filteredExpenses.filter((expense) => expense.date === dateStr);
  };

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  };

  const filteredExpenses = expenses.filter((e) => {
    const d = new Date(e.date + "T00:00:00");
    switch (rangeFilter) {
      case "this_month":
        return d >= startOfMonth && d <= now;
      case "last_month":
        return d >= startOfLastMonth && d <= endOfLastMonth;
      case "last_3_months": {
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
        return d >= threeMonthsAgo && d <= now;
      }
      case "last_6_months": {
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
        return d >= sixMonthsAgo && d <= now;
      }
      case "last_7_days":
        return d >= daysAgo(7) && d <= now;
      case "last_30_days":
        return d >= daysAgo(30) && d <= now;
      case "all":
      default:
        return true;
    }
  });

  // Determine active range for coherence with calendar/list
  const { rangeStart, rangeEnd } = (() => {
    switch (rangeFilter) {
      case "this_month":
        return { rangeStart: new Date(now.getFullYear(), now.getMonth(), 1), rangeEnd: now };
      case "last_month":
        return { rangeStart: new Date(now.getFullYear(), now.getMonth() - 1, 1), rangeEnd: new Date(now.getFullYear(), now.getMonth(), 0) };
      case "last_3_months":
        return { rangeStart: new Date(now.getFullYear(), now.getMonth() - 2, 1), rangeEnd: now };
      case "last_6_months":
        return { rangeStart: new Date(now.getFullYear(), now.getMonth() - 5, 1), rangeEnd: now };
      case "last_7_days":
        return { rangeStart: daysAgo(7), rangeEnd: now };
      case "last_30_days":
        return { rangeStart: daysAgo(30), rangeEnd: now };
      case "all":
      default:
        return { rangeStart: new Date(1970, 0, 1), rangeEnd: now };
    }
  })();

  // When filter changes, keep selection meaningful
  useEffect(() => {
    const toDate = (ymd: string) => new Date(ymd + "T00:00:00");
    const inRange = filteredExpenses
      .map(e => e.date)
      .filter(Boolean)
      .sort(); // ascending

    const outOfRange = selectedDate < rangeStart || selectedDate > rangeEnd;
    const noDataForSelected = getExpensesForDate(selectedDate).length === 0;

    if (outOfRange || noDataForSelected) {
      const latest = inRange.length ? inRange[inRange.length - 1] : null;
      if (latest) {
        setSelectedDate(toDate(latest));
      } else {
        setSelectedDate(rangeEnd);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeFilter, expenses]);

  const selectedDateExpenses = selectedDate ? getExpensesForDate(selectedDate) : [];
  const displayedExpenses = viewMode === "date" ? selectedDateExpenses : filteredExpenses;
  const totalDisplayed = displayedExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Calendrier des Dépenses</h1>
          <p className="text-muted-foreground">Consultez vos dépenses par date</p>
        </div>
        <div className="w-full sm:w-auto">
          <Select value={rangeFilter} onValueChange={(v) => { setRangeFilter(v); setViewMode("range"); }}>
            <SelectTrigger className="sm:w-[260px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <SelectValue placeholder="Plage de dates" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this_month">Ce mois</SelectItem>
              <SelectItem value="last_month">Mois dernier</SelectItem>
              <SelectItem value="last_7_days">7 derniers jours</SelectItem>
              <SelectItem value="last_30_days">30 derniers jours</SelectItem>
              <SelectItem value="last_3_months">3 derniers mois</SelectItem>
              <SelectItem value="last_6_months">6 derniers mois</SelectItem>
              <SelectItem value="all">Tout</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {/* Skeleton pour Calendrier */}
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Calendrier</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full space-y-4">
                {/* En-tête du calendrier */}
                <div className="flex items-center justify-between">
                  <Skeleton className="h-8 w-24" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                  </div>
                </div>
                {/* Jours de la semaine */}
                <div className="grid grid-cols-7 gap-2">
                  {[...Array(7)].map((_, i) => (
                    <Skeleton key={i} className="h-6 w-full" />
                  ))}
                </div>
                {/* Grille de dates */}
                <div className="grid grid-cols-7 gap-2">
                  {[...Array(35)].map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-md" />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skeleton pour Liste des dépenses */}
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>
                <Skeleton className="h-6 w-48" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-xl bg-expense/10 p-4">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-32" />
                </div>
                <div className="space-y-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="rounded-xl border p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-5 w-24 rounded-full" />
                        </div>
                        <Skeleton className="h-6 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Calendrier</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setSelectedDate(date);
                      setViewMode("date");
                    }
                  }}
                  className="rounded-xl border w-full mx-auto"
                  classNames={{
                    months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 w-full",
                    month: "space-y-4 w-full",
                    table: "w-full border-collapse",
                    head_row: "flex w-full",
                    head_cell: "text-muted-foreground rounded-md w-full font-normal text-[0.8rem]",
                    row: "flex w-full mt-2",
                    cell: "text-center text-sm p-0 relative w-full [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                    day: "h-12 w-full p-0 font-normal aria-selected:opacity-100 rounded-lg hover:bg-accent hover:text-accent-foreground",
                  }}
                  defaultMonth={selectedDate}
                  disabled={[{ before: rangeStart }, { after: rangeEnd }]}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>
                {viewMode === "date" ? (
                  <>Dépenses du {selectedDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</>
                ) : (
                  <>
                    {rangeFilter === 'this_month' && 'Dépenses de ce mois'}
                    {rangeFilter === 'last_month' && 'Dépenses du mois dernier'}
                    {rangeFilter === 'last_7_days' && 'Dépenses des 7 derniers jours'}
                    {rangeFilter === 'last_30_days' && 'Dépenses des 30 derniers jours'}
                    {rangeFilter === 'last_3_months' && 'Dépenses des 3 derniers mois'}
                    {rangeFilter === 'last_6_months' && 'Dépenses des 6 derniers mois'}
                    {rangeFilter === 'all' && 'Toutes les dépenses'}
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {displayedExpenses.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {viewMode === 'date' ? 'Aucune dépense pour cette date' : 'Aucune dépense pour cette plage'}
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl bg-expense/10 p-4">
                    <div className="text-sm text-muted-foreground">Total {viewMode === 'date' ? 'du jour' : 'de la plage'}</div>
                    <div className="text-2xl font-bold text-expense">
                      {formatCurrency(totalDisplayed, userCurrency)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {displayedExpenses.map((expense) => (
                      <div key={expense.id} className="rounded-xl border p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">{expense.title}</h4>
                            {expense.categories && (
                              <Badge variant="expense" className="mt-1">
                                {expense.categories.name}
                              </Badge>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-expense">
                              {formatCurrency(expense.amount, userCurrency)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
