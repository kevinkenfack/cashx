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
  goalId: z.string().min(1, "L'objectif est requis"),
  amount: z.string().min(1, "Le montant est requis"),
});

interface SavingsGoal {
  id: string;
  name: string;
  target_amount: number;
  current_amount: number;
}

interface ContributeToGoalFormProps {
  onSuccess: () => void;
}

export default function ContributeToGoalForm({
  onSuccess,
}: ContributeToGoalFormProps) {
  const [loading, setLoading] = useState(false);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [currency, setCurrency] = useState<string>("EUR");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goalId: "",
      amount: "",
    },
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [goalsResult, profileResult] = await Promise.all([
        supabase.from("savings_goals").select("*").eq("user_id", user.id),
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
      ]);

      if (goalsResult.data) setGoals(goalsResult.data);
      if (profileResult.data?.currency) setCurrency(profileResult.data.currency);
    } catch (error) {
      console.error("Error loading goals:", error);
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
      const goal = goals.find((g) => g.id === values.goalId);

      if (!goal) {
        toast.error("Objectif non trouvé");
        return;
      }

      // Create contribution
      const { error: contributionError } = await supabase
        .from("savings_goal_contributions")
        .insert({
          goal_id: values.goalId,
          user_id: user.id,
          amount,
        });

      if (contributionError) throw contributionError;

      // Update goal current amount
      const newAmount = goal.current_amount + amount;
      const { error: goalError } = await supabase
        .from("savings_goals")
        .update({ current_amount: newAmount })
        .eq("id", values.goalId);

      if (goalError) throw goalError;

      toast.success("Contribution ajoutée avec succès !");
      form.reset();
      onSuccess();
    } catch (error) {
      console.error("Error creating contribution:", error);
      toast.error("Erreur lors de l'ajout de la contribution");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="goalId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Objectif</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un objectif" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {goals.map((goal) => (
                    <SelectItem key={goal.id} value={goal.id}>
                      {goal.name} ({formatCurrency(goal.current_amount, currency)}/
                      {formatCurrency(goal.target_amount, currency)})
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
                  placeholder="50000"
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
              Ajout en cours...
            </>
          ) : (
            "Ajouter la contribution"
          )}
        </Button>
      </form>
    </Form>
  );
}
