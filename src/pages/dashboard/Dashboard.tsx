import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { KPICard } from "@/components/dashboard/KPICard";
import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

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
            <CardTitle>Derniers Revenus</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">Aucun revenu récent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dernières Dépenses</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">Aucune dépense récente</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
