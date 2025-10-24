import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/format";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  sourceAccountId: z.string().min(1, "Le compte source est requis"),
  savingsAccountId: z.string().min(1, "Le compte d'épargne est requis"),
  amount: z.string().min(1, "Le montant est requis"),
});

interface Account {
  id: string;
  name: string;
  balance: number;
}

interface TransferToSavingsFormProps {
  onSuccess: () => void;
}

export default function TransferToSavingsForm({
  onSuccess,
}: TransferToSavingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [savingsAccounts, setSavingsAccounts] = useState<Account[]>([]);
  const [currency, setCurrency] = useState<string>("EUR");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sourceAccountId: "",
      savingsAccountId: "",
      amount: "",
    },
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [accountsResult, savingsResult, profileResult] = await Promise.all([
        supabase.from("accounts").select("*").eq("user_id", user.id),
        supabase.from("savings_accounts").select("*").eq("user_id", user.id),
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
      ]);

      if (accountsResult.data) setAccounts(accountsResult.data);
      if (savingsResult.data) setSavingsAccounts(savingsResult.data);
      if (profileResult.data?.currency) setCurrency(profileResult.data.currency);
    } catch (error) {
      console.error("Error loading accounts:", error);
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Vous devez être connecté");
        return;
      }

      const amount = parseFloat(values.amount);
      const sourceAccount = accounts.find((a) => a.id === values.sourceAccountId);

      if (!sourceAccount || sourceAccount.balance < amount) {
        toast.error("Solde insuffisant");
        return;
      }

      // Create transaction
      const { error: transactionError } = await supabase
        .from("savings_transactions")
        .insert({
          user_id: user.id,
          savings_account_id: values.savingsAccountId,
          source_account_id: values.sourceAccountId,
          amount,
          type: "deposit",
        });

      if (transactionError) throw transactionError;

      // Update source account balance
      const { error: sourceError } = await supabase
        .from("accounts")
        .update({ balance: sourceAccount.balance - amount })
        .eq("id", values.sourceAccountId);

      if (sourceError) throw sourceError;

      // Update savings account balance
      const savingsAccount = savingsAccounts.find(
        (a) => a.id === values.savingsAccountId
      );
      if (savingsAccount) {
        const { error: savingsError } = await supabase
          .from("savings_accounts")
          .update({ balance: savingsAccount.balance + amount })
          .eq("id", values.savingsAccountId);

        if (savingsError) throw savingsError;
      }

      toast.success("Transfert effectué avec succès !");
      form.reset();
      onSuccess();
    } catch (error) {
      console.error("Error creating transfer:", error);
      toast.error("Erreur lors du transfert");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="sourceAccountId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Depuis le compte</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un compte" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name} ({formatCurrency(account.balance, currency)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="savingsAccountId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vers le compte d'épargne</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un compte d'épargne" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {savingsAccounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name} ({formatCurrency(account.balance, currency)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Montant</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="20000"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Transfert en cours...
            </>
          ) : (
            "Transférer"
          )}
        </Button>
      </form>
    </Form>
  );
}
