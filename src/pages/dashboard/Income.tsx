import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Search, Filter, Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/format";
import IncomeForm from "@/components/forms/IncomeForm";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { useIsMobile } from "@/hooks/use-mobile";

// Determine a stable color class for a category name
const categoryColors = [
  "bg-emerald-500",
  "bg-blue-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-violet-500",
  "bg-teal-500",
  "bg-lime-500",
  "bg-fuchsia-500",
  "bg-cyan-500",
  "bg-orange-500",
];

// Matching subtle background tints
const categoryBgTints = [
  "bg-emerald-500/10",
  "bg-blue-500/10",
  "bg-amber-500/10",
  "bg-rose-500/10",
  "bg-violet-500/10",
  "bg-teal-500/10",
  "bg-lime-500/10",
  "bg-fuchsia-500/10",
  "bg-cyan-500/10",
  "bg-orange-500/10",
];

function hashString(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function getCategoryDotClass(name?: string) {
  if (!name) return "bg-muted";
  const idx = hashString(name) % categoryColors.length;
  return categoryColors[idx];
}

function getCategoryBgClass(name?: string) {
  if (!name) return "";
  const idx = hashString(name) % categoryBgTints.length;
  return categoryBgTints[idx];
}

export default function Income() {
  const [incomes, setIncomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [categories, setCategories] = useState<any[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<any>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [currencyCode, setCurrencyCode] = useState<string>("EUR");

  const loadIncomes = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [incomesRes, profileRes] = await Promise.all([
        supabase
          .from("income")
          .select(`
            *,
            categories (name),
            accounts (name)
          `)
          .eq("user_id", user.id)
          .order("date", { ascending: false }),
        supabase
          .from("profiles")
          .select("currency")
          .eq("id", user.id)
          .single(),
      ]);

      if (incomesRes.error) throw incomesRes.error;
      setIncomes(incomesRes.data || []);
      if (profileRes.data?.currency) setCurrencyCode(profileRes.data.currency);
    } catch (error: any) {
      toast.error("Erreur lors du chargement", {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("categories")
        .select("id, name")
        .eq("user_id", user.id)
        .eq("type", "income")
        .order("name");
      setCategories(data || []);
    } catch (e) {
      // ignore silently for filter list
    }
  };

  useEffect(() => {
    loadIncomes();
    loadCategories();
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

  const filteredIncomes = incomes.filter((income) => {
    const matchesSearch = income.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all"
        ? true
        : categoryFilter === "uncategorized"
          ? !income.category_id
          : income.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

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
            <SheetContent
              side="bottom"
              className="h-[90vh] rounded-t-3xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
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
          <div className="ml-auto">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="sm:w-[220px] max-sm:w-10 max-sm:px-2">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  <span className="max-sm:hidden">
                    <SelectValue placeholder="Filtrer par catégorie" />
                  </span>
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les catégories</SelectItem>
                <SelectItem value="uncategorized">Non catégorisé</SelectItem>
                {categories.map((cat: any) => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto -mx-6 px-6 table-scroll app-sidebar-scroll">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="whitespace-nowrap">Titre</TableHead>
                <TableHead className="whitespace-nowrap">Date</TableHead>
                <TableHead className="whitespace-nowrap">Catégorie</TableHead>
                <TableHead className="whitespace-nowrap">Compte</TableHead>
                <TableHead className="whitespace-nowrap">Description</TableHead>
                <TableHead className="text-right whitespace-nowrap">Montant</TableHead>
                <TableHead className="text-right whitespace-nowrap">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell className="whitespace-nowrap">
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Skeleton className="h-6 w-28" />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-40" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-4 w-20 ml-auto" />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredIncomes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucun revenu trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredIncomes.map((income) => (
                  <TableRow key={income.id}>
                    <TableCell className="font-medium whitespace-nowrap">{income.title}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatDate(income.date)}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {income.categories?.name ? (
                        <Badge
                          variant="outline"
                          className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-center ${getCategoryBgClass(income.categories.name)}`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${getCategoryDotClass(income.categories.name)}`}
                            aria-hidden="true"
                          />
                          {income.categories.name}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">Non catégorisé</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{income.accounts?.name}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {income.description || "-"}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-income whitespace-nowrap">
                      {formatCurrency(income.amount, currencyCode)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedIncome(income);
                            setViewDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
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
      </Card>

      {isMobile ? (
        <Sheet open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <SheetContent
            side="bottom"
            className="h-[90vh] rounded-t-3xl p-0"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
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

      {/* View Details Dialog/Sheet */}
      {isMobile ? (
        <Sheet open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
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
                <h2 className="text-xl font-semibold">Détails du revenu</h2>
              </div>
              <div className="px-6 pb-6">
                {selectedIncome && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Titre</p>
                      <p className="text-lg font-semibold">{selectedIncome.title}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Montant</p>
                      <p className="text-2xl font-bold text-income">{formatCurrency(selectedIncome.amount, currencyCode)}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Date</p>
                      <p className="text-base">{formatDate(selectedIncome.date)}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Catégorie</p>
                      {selectedIncome.categories?.name ? (
                        <Badge
                          variant="outline"
                          className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-center ${getCategoryBgClass(selectedIncome.categories.name)}`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${getCategoryDotClass(selectedIncome.categories.name)}`}
                            aria-hidden="true"
                          />
                          {selectedIncome.categories.name}
                        </Badge>
                      ) : (
                        <p className="text-base text-muted-foreground">Non catégorisé</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Compte</p>
                      <p className="text-base">{selectedIncome.accounts?.name}</p>
                    </div>
                    {selectedIncome.description && (
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Description</p>
                        <p className="text-base bg-income/10 rounded-md p-2">{selectedIncome.description}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Détails du revenu</DialogTitle>
            </DialogHeader>
            {selectedIncome && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Titre</p>
                  <p className="text-lg font-semibold">{selectedIncome.title}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Montant</p>
                  <p className="text-2xl font-bold text-income">{formatCurrency(selectedIncome.amount, currencyCode)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="text-base">{formatDate(selectedIncome.date)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Catégorie</p>
                  {selectedIncome.categories?.name ? (
                    <Badge
                      variant="outline"
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 font-medium text-center ${getCategoryBgClass(selectedIncome.categories.name)}`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${getCategoryDotClass(selectedIncome.categories.name)}`}
                        aria-hidden="true"
                      />
                      {selectedIncome.categories.name}
                    </Badge>
                  ) : (
                    <p className="text-base text-muted-foreground">Non catégorisé</p>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Compte</p>
                  <p className="text-base">{selectedIncome.accounts?.name}</p>
                </div>
                {selectedIncome.description && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Description</p>
                    <p className="text-base bg-income/10 rounded-md p-2">{selectedIncome.description}</p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}