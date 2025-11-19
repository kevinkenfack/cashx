import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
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
import { DatePicker } from "@/components/ui/date-picker";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  targetAmount: z.string().min(1, "Le montant est requis"),
  deadline: z.date({
    required_error: "La date limite est requise",
  }),
});

interface EditGoalFormProps {
  goalId: string;
  initialData: {
    name: string;
    target_amount: number;
    deadline: string;
  };
  onSuccess: () => void;
}

export default function EditGoalForm({ goalId, initialData, onSuccess }: EditGoalFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData.name,
      targetAmount: initialData.target_amount.toString(),
      deadline: new Date(initialData.deadline),
    },
  });

  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("savings_goals")
        .update({
          name: values.name,
          target_amount: parseFloat(values.targetAmount),
          deadline: formatLocalDate(values.deadline),
        })
        .eq("id", goalId);

      if (error) throw error;

      toast.success("Objectif modifié avec succès !");
      onSuccess();
    } catch (error) {
      console.error("Error updating goal:", error);
      toast.error("Erreur lors de la modification de l'objectif");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom de l'objectif</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Acheter une moto" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="targetAmount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Montant cible</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="300000"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="deadline"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date limite</FormLabel>
              <DatePicker
                date={field.value}
                onDateChange={field.onChange}
                placeholder="Sélectionner une date"
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Modification...
            </>
          ) : (
            "Modifier l'objectif"
          )}
        </Button>
      </form>
    </Form>
  );
}
