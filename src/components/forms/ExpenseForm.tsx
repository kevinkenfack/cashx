import { useState } from "react";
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
  onSuccess?: () => void;
}

export default function ExpenseForm({ onSuccess }: ExpenseFormProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
  });

  // Charger les catégories et comptes
  useState(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [categoriesRes, accountsRes] = await Promise.all([
        supabase.from("categories").select("*").eq("user_id", user.id).eq("type", "expense"),
        supabase.from("accounts").select("*").eq("user_id", user.id),
      ]);

      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (accountsRes.data) setAccounts(accountsRes.data);
    };
    loadData();
  });

  const onSubmit = async (data: ExpenseFormData) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté");
        return;
      }

      const { error } = await supabase.from("expenses").insert({
        user_id: user.id,
        title: data.title,
        amount: parseFloat(data.amount),
        category_id: data.category_id || null,
        account_id: data.account_id,
        date: selectedDate.toISOString().split("T")[0],
        description: data.description || null,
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
        description: `${parseFloat(data.amount).toFixed(2)}€ déduit de votre compte`,
      });

      reset();
      setSelectedDate(new Date());
      onSuccess?.();
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error("Impossible d'ajouter la dépense", {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-expense/20">
      <CardHeader>
        <CardTitle className="text-expense">Ajouter une Dépense</CardTitle>
        <CardDescription>Enregistrez une nouvelle dépense</CardDescription>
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
            <Select onValueChange={(value) => setValue("category_id", value)} disabled={loading}>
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
            <Select onValueChange={(value) => setValue("account_id", value)} disabled={loading}>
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
            Ajouter Dépense
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
