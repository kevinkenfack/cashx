import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { formatCurrency } from "@/lib/format";

interface Income {
  id: string;
  title: string;
  date: string;
  amount: number;
  categories?: {
    name: string;
  };
}

export default function IncomeCalendar() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [userCurrency, setUserCurrency] = useState("EUR");

  useEffect(() => {
    checkAuth();
    fetchUserProfile();
    fetchIncomes();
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

  const fetchIncomes = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("income")
      .select(`
        *,
        categories (
          name
        )
      `)
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      toast.error("Erreur lors du chargement des revenus");
    } else {
      setIncomes(data || []);
    }
    setLoading(false);
  };

  const toYmdLocal = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getIncomesForDate = (date: Date) => {
    const dateStr = toYmdLocal(date);
    return incomes.filter((income) => income.date === dateStr);
  };

  const selectedDateIncomes = selectedDate ? getIncomesForDate(selectedDate) : [];
  const totalForDate = selectedDateIncomes.reduce((sum, income) => sum + Number(income.amount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Calendrier des Revenus</h1>
        <p className="text-muted-foreground">Consultez vos revenus par date</p>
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
                Revenus du {selectedDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDateIncomes.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Aucun revenu pour cette date
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl bg-income/10 p-4">
                    <div className="text-sm text-muted-foreground">Total du jour</div>
                    <div className="text-2xl font-bold text-income">
                      {formatCurrency(totalForDate, userCurrency)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selectedDateIncomes.map((income) => (
                      <div key={income.id} className="rounded-xl border p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">{income.title}</h4>
                            {income.categories && (
                              <Badge variant="income" className="mt-1">
                                {income.categories.name}
                              </Badge>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-income">
                              {formatCurrency(income.amount, userCurrency)}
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
