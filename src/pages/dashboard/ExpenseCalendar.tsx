import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { formatCurrency } from "@/lib/format";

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
    return expenses.filter((expense) => expense.date === dateStr);
  };

  const selectedDateExpenses = selectedDate ? getExpensesForDate(selectedDate) : [];
  const totalForDate = selectedDateExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Calendrier des Dépenses</h1>
        <p className="text-muted-foreground">Consultez vos dépenses par date</p>
      </div>

      {loading ? (
        <Card className="rounded-xl">
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">Chargement...</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>Calendrier</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-xl border"
              />
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardHeader>
              <CardTitle>
                Dépenses du {selectedDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDateExpenses.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Aucune dépense pour cette date
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl bg-expense/10 p-4">
                    <div className="text-sm text-muted-foreground">Total du jour</div>
                    <div className="text-2xl font-bold text-expense">
                      {formatCurrency(totalForDate, userCurrency)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selectedDateExpenses.map((expense) => (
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
