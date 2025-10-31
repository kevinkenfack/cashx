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
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import CreateGoalForm from "@/components/savings/CreateGoalForm";
import EditGoalForm from "@/components/savings/EditGoalForm";
import ContributeToGoalForm from "@/components/savings/ContributeToGoalForm";
import SavingsGoalCard from "@/components/savings/SavingsGoalCard";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { Loader2, Target, Plus, TrendingUp, Trash2, Pencil, XCircle } from "lucide-react";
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
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);
  const [goalToEdit, setGoalToEdit] = useState<SavingsGoal | null>(null);
  const isMobile = useIsMobile();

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

  // Séparer les objectifs en trois catégories
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeGoals = goals.filter((g) => {
    const deadline = new Date(g.deadline);
    deadline.setHours(0, 0, 0, 0);
    return g.current_amount < g.target_amount && deadline >= today;
  });

  const failedGoals = goals.filter((g) => {
    const deadline = new Date(g.deadline);
    deadline.setHours(0, 0, 0, 0);
    return g.current_amount < g.target_amount && deadline < today;
  });

  const completedGoals = goals.filter((g) => g.current_amount >= g.target_amount);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Objectifs d'épargne</h1>
        <p className="text-muted-foreground mt-1">
          Définissez et suivez vos objectifs d'épargne
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {isMobile ? (
          <Sheet open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
            <SheetTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Nouvel objectif
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="h-auto max-h-[85vh] rounded-t-3xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <div className="flex flex-col">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Créer un objectif d'épargne</h2>
                </div>
                <div className="px-6 pb-6">
                  <CreateGoalForm
                    onSuccess={() => {
                      setGoalDialogOpen(false);
                      loadData();
                    }}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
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
        )}

        {isMobile ? (
          <Sheet open={contributeDialogOpen} onOpenChange={setContributeDialogOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <TrendingUp className="mr-2 h-4 w-4" />
                Ajouter une contribution
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="h-auto max-h-[85vh] rounded-t-3xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <div className="flex flex-col">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Contribuer à un objectif</h2>
                </div>
                <div className="px-6 pb-6">
                  <ContributeToGoalForm
                    onSuccess={() => {
                      setContributeDialogOpen(false);
                      loadData();
                    }}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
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
        )}
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">En cours ({activeGoals.length})</TabsTrigger>
          <TabsTrigger value="failed">Non atteints ({failedGoals.length})</TabsTrigger>
          <TabsTrigger value="completed">Atteints ({completedGoals.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-8 w-28" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-2 w-full" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : activeGoals.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Aucun objectif en cours pour le moment
                  </p>
                </CardContent>
              </Card>
            ) : (
              activeGoals.map((goal) => (
              <div key={goal.id} className="relative">
                <div className="absolute top-2 right-2 z-10 flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setGoalToEdit(goal);
                      setEditDialogOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setGoalToDelete(goal.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <SavingsGoalCard
                  name={goal.name}
                  targetAmount={goal.target_amount}
                  currentAmount={goal.current_amount}
                  deadline={goal.deadline}
                  currency={currency}
                />
              </div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="failed" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-8 w-28" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-2 w-full" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : failedGoals.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Aucun objectif non atteint
                  </p>
                </CardContent>
              </Card>
            ) : (
              failedGoals.map((goal) => (
              <div key={goal.id} className="relative">
                <div className="absolute top-2 right-2 z-10 flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setGoalToEdit(goal);
                      setEditDialogOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setGoalToDelete(goal.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <SavingsGoalCard
                  name={goal.name}
                  targetAmount={goal.target_amount}
                  currentAmount={goal.current_amount}
                  deadline={goal.deadline}
                  currency={currency}
                />
              </div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-8 w-28" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-2 w-full" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : completedGoals.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Aucun objectif atteint pour le moment
                  </p>
                </CardContent>
              </Card>
            ) : (
              completedGoals.map((goal) => (
              <div key={goal.id} className="relative">
                <div className="absolute top-2 right-2 z-10">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setGoalToDelete(goal.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
                <SavingsGoalCard
                  name={goal.name}
                  targetAmount={goal.target_amount}
                  currentAmount={goal.current_amount}
                  deadline={goal.deadline}
                  currency={currency}
                />
              </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog de modification */}
      {goalToEdit && (
        isMobile ? (
          <Sheet open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <SheetContent
              side="bottom"
              className="h-auto max-h-[85vh] rounded-t-3xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <div className="flex flex-col">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Modifier l'objectif</h2>
                </div>
                <div className="px-6 pb-6">
                  <EditGoalForm
                    goalId={goalToEdit.id}
                    initialData={{
                      name: goalToEdit.name,
                      target_amount: goalToEdit.target_amount,
                      deadline: goalToEdit.deadline,
                    }}
                    onSuccess={() => {
                      setEditDialogOpen(false);
                      setGoalToEdit(null);
                      loadData();
                    }}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier l'objectif</DialogTitle>
              </DialogHeader>
              <EditGoalForm
                goalId={goalToEdit.id}
                initialData={{
                  name: goalToEdit.name,
                  target_amount: goalToEdit.target_amount,
                  deadline: goalToEdit.deadline,
                }}
                onSuccess={() => {
                  setEditDialogOpen(false);
                  setGoalToEdit(null);
                  loadData();
                }}
              />
            </DialogContent>
          </Dialog>
        )
      )}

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
