import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CreateGoalForm from "@/components/savings/CreateGoalForm";
import ContributeToGoalForm from "@/components/savings/ContributeToGoalForm";
import SavingsGoalCard from "@/components/savings/SavingsGoalCard";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { Loader2, Target, Plus, TrendingUp, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface SavingsGoal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
}

export default function SavingsGoals() {
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("EUR");
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [contributeDialogOpen, setContributeDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [profileResult, goalsResult] = await Promise.all([
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
        supabase
          .from("savings_goals")
          .select("*")
          .eq("user_id", user.id)
          .order("deadline", { ascending: true }),
      ]);

      if (profileResult.data) setCurrency(profileResult.data.currency);
      if (goalsResult.data) setGoals(goalsResult.data);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGoal = async () => {
    if (!goalToDelete) return;

    try {
      const { error } = await supabase.from("savings_goals").delete().eq("id", goalToDelete);

      if (error) throw error;

      toast.success("Objectif supprimé avec succès !");
      loadData();
    } catch (error) {
      console.error("Error deleting goal:", error);
      toast.error("Erreur lors de la suppression");
    } finally {
      setDeleteDialogOpen(false);
      setGoalToDelete(null);
    }
  };

  const activeGoals = goals.filter((g) => g.current_amount < g.target_amount);
  const completedGoals = goals.filter((g) => g.current_amount >= g.target_amount);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Objectifs d'épargne</h1>
        <p className="text-muted-foreground mt-1">
          Définissez et suivez vos objectifs d'épargne
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Nouvel objectif
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un objectif d'épargne</DialogTitle>
            </DialogHeader>
            <CreateGoalForm
              onSuccess={() => {
                setGoalDialogOpen(false);
                loadData();
              }}
            />
          </DialogContent>
        </Dialog>

        <Dialog open={contributeDialogOpen} onOpenChange={setContributeDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto">
              <TrendingUp className="mr-2 h-4 w-4" />
              Ajouter une contribution
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Contribuer à un objectif</DialogTitle>
            </DialogHeader>
            <ContributeToGoalForm
              onSuccess={() => {
                setContributeDialogOpen(false);
                loadData();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="active">En cours ({activeGoals.length})</TabsTrigger>
          <TabsTrigger value="completed">Atteints ({completedGoals.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeGoals.map((goal) => (
              <div key={goal.id} className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 z-10"
                  onClick={() => {
                    setGoalToDelete(goal.id);
                    setDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
                <SavingsGoalCard
                  name={goal.name}
                  targetAmount={goal.target_amount}
                  currentAmount={goal.current_amount}
                  deadline={goal.deadline}
                  currency={currency}
                />
              </div>
            ))}

            {activeGoals.length === 0 && (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Aucun objectif en cours pour le moment
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedGoals.map((goal) => (
              <div key={goal.id} className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 z-10"
                  onClick={() => {
                    setGoalToDelete(goal.id);
                    setDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
                <SavingsGoalCard
                  name={goal.name}
                  targetAmount={goal.target_amount}
                  currentAmount={goal.current_amount}
                  deadline={goal.deadline}
                  currency={currency}
                />
              </div>
            ))}

            {completedGoals.length === 0 && (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Aucun objectif atteint pour le moment
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteGoal}
        title="Supprimer cet objectif ?"
        description="Cette action est irréversible. Toutes les contributions liées à cet objectif seront également supprimées."
      />
    </div>
  );
}
