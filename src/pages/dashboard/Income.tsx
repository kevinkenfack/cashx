import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import IncomeForm from "@/components/forms/IncomeForm";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Income() {
  const [incomes, setIncomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<any>(null);

  const loadIncomes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("income")
        .select(`
          *,
          categories (name),
          accounts (name)
        `)
        .eq("user_id", user.id)
        .order("date", { ascending: false });

      if (error) throw error;
      setIncomes(data || []);
    } catch (error: any) {
      toast.error("Erreur lors du chargement", {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncomes();
  }, []);

  const handleEdit = (income: any) => {
    setSelectedIncome(income);
    setEditDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedIncome) return;

    try {
      const { error } = await supabase
        .from("income")
        .delete()
        .eq("id", selectedIncome.id);
      if (error) throw error;

      // Mettre à jour le solde du compte
      const { data: account } = await supabase
        .from("accounts")
        .select("balance")
        .eq("id", selectedIncome.account_id)
        .single();

      if (account) {
        await supabase
          .from("accounts")
          .update({ balance: Number(account.balance) - selectedIncome.amount })
          .eq("id", selectedIncome.account_id);
      }

      toast.success("Revenu supprimé avec succès");
      setDeleteDialogOpen(false);
      setSelectedIncome(null);
      loadIncomes();
    } catch (error: any) {
      toast.error("Erreur lors de la suppression", {
        description: error.message,
      });
    }
  };

  const filteredIncomes = incomes.filter((income) =>
    income.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isMobile = useIsMobile();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Revenus</h1>
          <p className="text-muted-foreground mt-1">
            Gérez vos sources de revenus
          </p>
        </div>

        {isMobile ? (
          <Sheet open={dialogOpen} onOpenChange={setDialogOpen}>
            <SheetTrigger asChild>
              <Button className="bg-income hover:bg-income/90">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un revenu
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl p-0">
              <div className="flex flex-col h-full">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Ajouter un revenu</h2>
                </div>
                <div className="flex-1 overflow-y-auto px-6">
                  <IncomeForm
                    onSuccess={() => {
                      setDialogOpen(false);
                      loadIncomes();
                    }}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-income hover:bg-income/90">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un revenu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Ajouter un revenu</DialogTitle>
              </DialogHeader>
              <IncomeForm
                onSuccess={() => {
                  setDialogOpen(false);
                  loadIncomes();
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un revenu..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>

{isMobile ? (
          <div className="space-y-4">
            {loading ? (
              <Card className="p-8 text-center text-muted-foreground">
                Chargement...
              </Card>
            ) : filteredIncomes.length === 0 ? (
              <Card className="p-8 text-center text-muted-foreground">
                Aucun revenu trouvé
              </Card>
            ) : (
              filteredIncomes.map((income) => (
                <Card key={income.id} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base break-words">{income.title}</h3>
                        <p className="text-sm text-muted-foreground">{formatDate(income.date)}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(income)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedIncome(income);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                      {income.categories?.name ? (
                        <Badge variant="income">{income.categories.name}</Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">Non catégorisé</span>
                      )}
                      <span className="text-sm text-muted-foreground">•</span>
                      <span className="text-sm">{income.accounts?.name}</span>
                    </div>
                    {income.description && (
                      <p className="text-sm text-muted-foreground break-words line-clamp-2">
                        {income.description}
                      </p>
                    )}
                    <div className="flex justify-end pt-2 border-t">
                      <span className="text-lg font-semibold text-income">
                        {formatCurrency(income.amount)}
                      </span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Compte</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredIncomes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Aucun revenu trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredIncomes.map((income) => (
                    <TableRow key={income.id}>
                      <TableCell className="font-medium">{income.title}</TableCell>
                      <TableCell>{formatDate(income.date)}</TableCell>
                      <TableCell>
                        {income.categories?.name ? (
                          <Badge variant="income">{income.categories.name}</Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">Non catégorisé</span>
                        )}
                      </TableCell>
                      <TableCell>{income.accounts?.name}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {income.description || "-"}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-income">
                        {formatCurrency(income.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(income)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedIncome(income);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {isMobile ? (
        <Sheet open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl p-0">
            <div className="flex flex-col h-full">
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
              </div>
              <div className="px-6 pb-4 flex-shrink-0">
                <h2 className="text-xl font-semibold">Modifier le revenu</h2>
              </div>
              <div className="flex-1 overflow-y-auto px-6">
                <IncomeForm
                  initialData={selectedIncome}
                  onSuccess={() => {
                    setEditDialogOpen(false);
                    setSelectedIncome(null);
                    loadIncomes();
                  }}
                />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Modifier le revenu</DialogTitle>
            </DialogHeader>
            <IncomeForm
              initialData={selectedIncome}
              onSuccess={() => {
                setEditDialogOpen(false);
                setSelectedIncome(null);
                loadIncomes();
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Supprimer ce revenu ?"
        description="Cette action est irréversible. Le revenu sera définitivement supprimé."
      />
    </div>
  );
}
