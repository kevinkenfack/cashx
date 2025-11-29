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

const incomeSchema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  amount: z.string().min(1, "Le montant est requis"),
  category_id: z.string().optional(),
  account_id: z.string().min(1, "Le compte est requis"),
  description: z.string().optional(),
});

type IncomeFormData = z.infer<typeof incomeSchema>;

interface IncomeFormProps {
  initialData?: any;
  onSuccess?: () => void;
}

export default function IncomeForm({ initialData, onSuccess }: IncomeFormProps) {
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
  } = useForm<IncomeFormData>({
    resolver: zodResolver(incomeSchema),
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
        supabase.from("categories").select("*").eq("user_id", user.id).eq("type", "income"),
        supabase.from("accounts").select("*").eq("user_id", user.id),
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
      ]);

      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (accountsRes.data) setAccounts(accountsRes.data);
      if (profileRes.data?.currency) setCurrency(profileRes.data.currency);
    };
    loadData();
  }, []);

  const onSubmit = async (data: IncomeFormData) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté");
        return;
      }

      const incomeData = {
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
          .from("income")
          .update(incomeData)
          .eq("id", initialData.id);

        if (error) throw error;

        // Retirer l'ancien montant de l'ancien compte
        if (oldAccountId) {
          const { data: oldAccount } = await supabase
            .from("accounts")
            .select("balance")
            .eq("id", oldAccountId)
            .single();

          if (oldAccount) {
            await supabase
              .from("accounts")
              .update({ balance: Number(oldAccount.balance) - oldAmount })
              .eq("id", oldAccountId);
          }
        }

        // Ajouter le nouveau montant au nouveau compte
        const { data: newAccount } = await supabase
          .from("accounts")
          .select("balance")
          .eq("id", data.account_id)
          .single();

        if (newAccount) {
          await supabase
            .from("accounts")
            .update({ balance: Number(newAccount.balance) + Number(data.amount) })
            .eq("id", data.account_id);
        }

        toast.success("Revenu modifié avec succès !");
      } else {
        // Mode création
        const { error } = await supabase.from("income").insert({
          user_id: user.id,
          ...incomeData,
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
            .update({ balance: Number(account.balance) + Number(data.amount) })
            .eq("id", data.account_id);
        }

        toast.success("Revenu ajouté avec succès !", {
          description: `${formatCurrency(parseFloat(data.amount), currency)} ajouté à votre compte`,
        });
      }

      reset();
      setSelectedDate(new Date());
      onSuccess?.();
    } catch (error: any) {
      console.error("Erreur:", error);
      toast.error(initialData ? "Impossible de modifier le revenu" : "Impossible d'ajouter le revenu", {
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-income/20">
      <CardHeader>
        <CardTitle className="text-income">
          {initialData ? "Modifier le Revenu" : "Ajouter un Revenu"}
        </CardTitle>
        <CardDescription>
          {initialData ? "Modifiez les informations du revenu" : "Enregistrez un nouveau revenu"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="income-title" className="text-income">Titre</Label>
            <Input
              id="income-title"
              placeholder="Salaire, Freelance..."
              {...register("title")}
              disabled={loading}
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="income-amount" className="text-income">Montant</Label>
            <Input
              id="income-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("amount")}
              disabled={loading}
            />
            {errors.amount && <p className="text-sm text-destructive">{errors.amount.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="income-category">Catégorie</Label>
            <Select
              onValueChange={(value) => setValue("category_id", value)}
              disabled={loading}
              defaultValue={initialData?.category_id || undefined}
            >
              <SelectTrigger id="income-category">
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
            <Label htmlFor="income-account" className="text-income">Compte</Label>
            <Select
              onValueChange={(value) => setValue("account_id", value)}
              disabled={loading}
              defaultValue={initialData?.account_id || undefined}
            >
              <SelectTrigger id="income-account">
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
            <Label htmlFor="income-date">Date</Label>
            <DatePicker
              id="income-date"
              date={selectedDate}
              onDateChange={(date) => date && setSelectedDate(date)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="income-description">Description</Label>
            <Textarea
              id="income-description"
              placeholder="Détails optionnels..."
              rows={3}
              {...register("description")}
              disabled={loading}
            />
          </div>

          <Button type="submit" className="w-full bg-income hover:bg-income/90" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Enregistrer" : "Ajouter Revenu"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
