import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Plus, Pencil, Trash2, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { Progress } from "@/components/ui/progress";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";
import { useIsMobile } from "@/hooks/use-mobile";

interface Budget {
  id: string;
  category_id: string;
  date: string;
  amount: number;
  categories?: {
    id: string;
    name: string;
  };
}

interface Category {
  id: string;
  name: string;
  type: string;
}

export default function Budget() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [allBudgets, setAllBudgets] = useState<Budget[]>([]); // Tous les budgets pour générer les années
  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [userCurrency, setUserCurrency] = useState("EUR");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  // Filter states
  const [filterMonth, setFilterMonth] = useState<number>(new Date().getMonth());
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear());

  // Form states
  const [categoryId, setCategoryId] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [amount, setAmount] = useState("");

  useEffect(() => {
    checkAuth();
    fetchUserProfile();
    fetchCategories();
    fetchExpenses();
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [filterMonth, filterYear]);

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

  const fetchCategories = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .eq("type", "expense")
      .order("name");

    if (error) {
      toast.error("Erreur lors du chargement des catégories");
    } else {
      setCategories(data || []);
    }
  };

  const fetchBudgets = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("budgets")
      .select(`
        *,
        categories (
          id,
          name
        )
      `)
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      toast.error("Erreur lors du chargement des budgets");
    } else {
      // Sauvegarder tous les budgets pour générer les années dynamiquement
      setAllBudgets(data || []);
      
      // Filtrer les budgets par mois et année
      const filtered = (data || []).filter(budget => {
        const budgetDate = new Date(budget.date);
        return budgetDate.getMonth() === filterMonth && 
               budgetDate.getFullYear() === filterYear;
      });
      setBudgets(filtered);
    }
    setLoading(false);
  };

  const fetchExpenses = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      console.error("Erreur lors du chargement des dépenses");
    } else {
      setExpenses(data || []);
    }
  };

  const calculateSpent = (budget: Budget) => {
    const budgetDate = new Date(budget.date);
    const month = budgetDate.getMonth();
    const year = budgetDate.getFullYear();

    const spent = expenses
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        return expense.category_id === budget.category_id &&
               expenseDate.getMonth() === month &&
               expenseDate.getFullYear() === year;
      })
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    return spent;
  };

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryId || !selectedDate || !amount) {
      toast.warning("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setIsSaving(true);

    const budgetData = {
      user_id: user.id,
      category_id: categoryId,
      date: formatLocalDate(selectedDate),
      amount: parseFloat(amount),
    };

    try {
      if (editingBudget) {
        const { error } = await supabase
          .from("budgets")
          .update(budgetData)
          .eq("id", editingBudget.id);

        if (error) throw error;
        toast.success("Budget modifié avec succès !");
      } else {
        const { error } = await supabase
          .from("budgets")
          .insert([budgetData]);

        if (error) throw error;
        toast.success("Budget créé avec succès !");
      }

      resetForm();
      fetchBudgets();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement du budget:", error);
      toast.error(editingBudget ? "Erreur lors de la modification du budget" : "Erreur lors de la création du budget");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setCategoryId(budget.category_id);
    setSelectedDate(new Date(budget.date));
    setAmount(budget.amount.toString());
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    setPendingDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    const { error } = await supabase
      .from("budgets")
      .delete()
      .eq("id", pendingDeleteId);

    if (error) {
      toast.error("Erreur lors de la suppression du budget");
    } else {
      toast.success("Budget supprimé avec succès !");
      fetchBudgets();
    }
    setDeleteDialogOpen(false);
    setPendingDeleteId(null);
  };

  const resetForm = () => {
    setEditingBudget(null);
    setCategoryId("");
    setSelectedDate(new Date());
    setAmount("");
    setIsDialogOpen(false);
  };

  const months = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  // Générer les années dynamiquement
  const currentYear = new Date().getFullYear();
  const getAvailableYears = () => {
    if (allBudgets.length === 0) {
      // Si aucun budget, afficher année actuelle + 2 ans en avant
      return Array.from({ length: 3 }, (_, i) => currentYear + 2 - i);
    }
    
    // Trouver l'année du budget le plus ancien
    const oldestYear = Math.min(
      ...allBudgets.map(b => new Date(b.date).getFullYear())
    );
    
    // Générer de l'année la plus ancienne jusqu'à 2 ans dans le futur
    const futureYear = currentYear + 2;
    const yearCount = futureYear - oldestYear + 1;
    
    return Array.from({ length: yearCount }, (_, i) => futureYear - i);
  };
  
  const years = getAvailableYears();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Budget</h1>
          <p className="text-muted-foreground">Gérez vos budgets mensuels</p>
        </div>
        {isMobile ? (
          <Sheet open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <SheetTrigger asChild>
              <Button className="rounded-xl w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Nouveau Budget
              </Button>
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="h-auto max-h-[85vh] rounded-t-2xl p-0"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <div className="flex flex-col">
                <div className="flex justify-center pt-3 pb-2">
                  <div className="w-10 h-1 bg-gray-400 rounded-full"></div>
                </div>
                <div className="px-6 pb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">
                    {editingBudget ? "Modifier le budget" : "Créer un budget"}
                  </h2>
                </div>
                <div className="px-6 pb-6">
                  <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Catégorie *</Label>
                <Select value={categoryId} onValueChange={setCategoryId} required>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Sélectionner une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date (Mois) *</Label>
                <DatePicker
                  id="date"
                  date={selectedDate}
                  onDateChange={(date) => date && setSelectedDate(date)}
                  placeholder="Sélectionner une date"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Montant *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="rounded-xl"
                  required
                />
              </div>

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={resetForm} className="rounded-xl">
                        Annuler
                      </Button>
                      <Button type="submit" className="rounded-xl">
                        {editingBudget ? "Modifier" : "Créer"}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="rounded-xl w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Nouveau Budget
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-xl">
              <DialogHeader>
                <DialogTitle>
                  {editingBudget ? "Modifier le budget" : "Créer un budget"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Catégorie *</Label>
                  <Select value={categoryId} onValueChange={setCategoryId} required>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date (Mois) *</Label>
                  <DatePicker
                    id="date"
                    date={selectedDate}
                    onDateChange={(date) => date && setSelectedDate(date)}
                    placeholder="Sélectionner une date"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Montant *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="rounded-xl"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={resetForm} className="rounded-xl">
                    Annuler
                  </Button>
                  <Button type="submit" className="rounded-xl" disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingBudget ? "Modifier" : "Créer"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filtres de mois et année */}
      <Card className="rounded-xl">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            {/* Label */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Période</span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl h-8 text-xs"
                onClick={() => {
                  setFilterMonth(new Date().getMonth());
                  setFilterYear(new Date().getFullYear());
                }}
              >
                Mois actuel
              </Button>
            </div>
            
            {/* Sélecteurs */}
            <div className="grid grid-cols-2 gap-3">
              <Select value={filterMonth.toString()} onValueChange={(value) => setFilterMonth(parseInt(value))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterYear.toString()} onValueChange={(value) => setFilterYear(parseInt(value))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        isMobile ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="rounded-xl">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="flex gap-1">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-2 w-full" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="rounded-xl">
            <CardContent className="py-8">
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-2 w-40 flex-1" />
                    <div className="flex gap-1">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )
      ) : budgets.length === 0 ? (
        <Card className="rounded-xl">
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">Aucun budget trouvé</p>
          </CardContent>
        </Card>
      ) : (
        isMobile ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {budgets.map((budget) => {
              const spent = calculateSpent(budget);
              const percentage = (spent / budget.amount) * 100;
              const isOverBudget = spent > budget.amount;

              return (
                <Card key={budget.id} className="rounded-xl">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{budget.categories?.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {new Date(budget.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(budget)}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(budget.id)}
                          className="h-8 w-8 p-0 text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Dépensé</span>
                      <span className={isOverBudget ? "text-destructive font-semibold" : "font-medium"}>
                        {formatCurrency(spent, userCurrency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Budget</span>
                      <span className="font-medium">{formatCurrency(budget.amount, userCurrency)}</span>
                    </div>
                    <Progress 
                      value={Math.min(percentage, 100)} 
                      className={isOverBudget ? "[&>*]:bg-destructive" : ""}
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className={isOverBudget ? "text-destructive" : "text-muted-foreground"}>
                        {percentage.toFixed(0)}% utilisé
                      </span>
                      <span className={isOverBudget ? "text-destructive font-medium" : "text-muted-foreground"}>
                        {isOverBudget ? "Dépassé" : `Reste ${formatCurrency(budget.amount - spent, userCurrency)}`}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="rounded-xl overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Mois</TableHead>
                      <TableHead className="text-right">Dépensé</TableHead>
                      <TableHead className="text-right">Budget</TableHead>
                      <TableHead>Progression</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {budgets.map((budget) => {
                      const spent = calculateSpent(budget);
                      const percentage = (spent / budget.amount) * 100;
                      const isOverBudget = spent > budget.amount;
                      return (
                        <TableRow key={budget.id}>
                          <TableCell className="font-medium">{budget.categories?.name}</TableCell>
                          <TableCell>
                            {new Date(budget.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                          </TableCell>
                          <TableCell className={`text-right ${isOverBudget ? 'text-destructive font-semibold' : ''}`}>
                            {formatCurrency(spent, userCurrency)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(budget.amount, userCurrency)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3 min-w-[160px]">
                              <Progress value={Math.min(percentage, 100)} className={`flex-1 ${isOverBudget ? '[&>*]:bg-destructive' : ''}`} />
                              <span className={`text-xs ${isOverBudget ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>{Math.round(percentage)}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(budget)}
                                className="h-8 w-8 p-0"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(budget.id)}
                                className="h-8 w-8 p-0 text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )
      )}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Supprimer le budget ?"
        description="Cette action est irréversible. Voulez-vous vraiment supprimer ce budget ?"
      />
    </div>
  );
}
