import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/format";
import { Loader2 } from "lucide-react";

const expenseSchema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  amount: z.string().min(1, "Le montant est requis"),
  category_id: z.string().optional(),
  account_id: z.string().min(1, "Le compte est requis"),
  description: z.string().optional(),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

interface ExpenseFormProps {
  initialData?: any;
  onSuccess?: () => void;
}

export default function ExpenseForm({ initialData, onSuccess }: ExpenseFormProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(
    initialData?.date ? new Date(initialData.date) : new Date()
  );
  const [currency, setCurrency] = useState<string>("EUR");

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          amount: initialData.amount.toString(),
          category_id: initialData.category_id || undefined,
          account_id: initialData.account_id,
          description: initialData.description || undefined,
        }
      : undefined,
  });

  // Synchroniser la date avec initialData
  useEffect(() => {
    if (initialData?.date) {
      setSelectedDate(new Date(initialData.date));
    }
  }, [initialData]);

  // Charger les catégories et comptes
  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [categoriesRes, accountsRes, profileRes] = await Promise.all([
        supabase.from("categories").select("*").eq("user_id", user.id).eq("type", "expense"),
        supabase.from("accounts").select("*").eq("user_id", user.id),
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
      ]);

      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (accountsRes.data) setAccounts(accountsRes.data);
      if (profileRes.data?.currency) setCurrency(profileRes.data.currency);
    };
    loadData();
  }, []);

  const onSubmit = async (data: ExpenseFormData) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté");
        return;
      }

      const expenseData = {
        title: data.title,
        amount: parseFloat(data.amount),
        category_id: data.category_id || null,
        account_id: data.account_id,
        date: formatLocalDate(selectedDate),
        description: data.description || null,
      };

      if (initialData) {
        // Mode édition
        const oldAmount = initialData.amount;
        const oldAccountId = initialData.account_id;

        const { error } = await supabase
          .from("expenses")
          .update(expenseData)
          .eq("id", initialData.id);

        if (error) throw error;

        // Rembourser l'ancien montant à l'ancien compte
        if (oldAccountId) {
          const { data: oldAccount } = await supabase
            .from("accounts")
            .select("balance")
            .eq("id", oldAccountId)
            .single();

          if (oldAccount) {
            await supabase
              .from("accounts")
              .update({ balance: Number(oldAccount.balance) + oldAmount })
              .eq("id", oldAccountId);
          }
        }

        // Déduire le nouveau montant du nouveau compte
        const { data: newAccount } = await supabase
          .from("accounts")
          .select("balance")
          .eq("id", data.account_id)
          .single();

        if (newAccount) {
          await supabase
            .from("accounts")
            .update({ balance: Number(newAccount.balance) - Number(data.amount) })
            .eq("id", data.account_id);
        }

        toast.success("Dépense modifiée avec succès !");
      } else {
        // Mode création
        const { error } = await supabase.from("expenses").insert({
          user_id: user.id,
          ...expenseData,
        });

        if (error) throw error;

        // Mettre à jour le solde du compte
        const { data: account } = await supabase
          .from("accounts")
          .select("balance")
          .eq("id", data.account_id)
          .single();

        if (account) {
          await supabase
            .from("accounts")
            .update({ balance: Number(account.balance) - Number(data.amount) })
            .eq("id", data.account_id);
        }

        toast.success("Dépense ajoutée avec succès !", {
          description: `${formatCurrency(parseFloat(data.amount), currency)} déduit de votre compte`,
        });
      }

      reset();
      setSelectedDate(new Date());
      onSuccess?.();
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(initialData ? "Impossible de modifier la dépense" : "Impossible d'ajouter la dépense", {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-expense/20">
      <CardHeader>
        <CardTitle className="text-expense">
          {initialData ? "Modifier la Dépense" : "Ajouter une Dépense"}
        </CardTitle>
        <CardDescription>
          {initialData ? "Modifiez les informations de la dépense" : "Enregistrez une nouvelle dépense"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="expense-title" className="text-expense">Titre</Label>
            <Input
              id="expense-title"
              placeholder="Restaurant, Courses..."
              {...register("title")}
              disabled={loading}
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="expense-amount" className="text-expense">Montant</Label>
            <Input
              id="expense-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("amount")}
              disabled={loading}
            />
            {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="expense-category">Catégorie</Label>
            <Select
              onValueChange={(value) => setValue("category_id", value)}
              disabled={loading}
              defaultValue={initialData?.category_id || undefined}
            >
              <SelectTrigger id="expense-category">
                <SelectValue placeholder="Sélectionner une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expense-account" className="text-expense">Compte</Label>
            <Select
              onValueChange={(value) => setValue("account_id", value)}
              disabled={loading}
              defaultValue={initialData?.account_id || undefined}
            >
              <SelectTrigger id="expense-account">
                <SelectValue placeholder="Sélectionner un compte" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((acc) => (
                  <SelectItem key={acc.id} value={acc.id}>
                    {acc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.account_id && <p className="text-sm text-destructive">{errors.account_id.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="expense-date">Date</Label>
            <DatePicker
              id="expense-date"
              date={selectedDate}
              onDateChange={(date) => date && setSelectedDate(date)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expense-description">Description</Label>
            <Textarea
              id="expense-description"
              placeholder="Détails optionnels..."
              rows={3}
              {...register("description")}
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full bg-expense hover:bg-expense/90" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Enregistrer" : "Ajouter Dépense"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
