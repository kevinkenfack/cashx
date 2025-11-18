import { useEffect, useState } from "react";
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
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
});

interface EditSavingsAccountFormProps {
  accountId: string;
  initialName: string;
  onSuccess: () => void;
}

export default function EditSavingsAccountForm({
  accountId,
  initialName,
  onSuccess,
}: EditSavingsAccountFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialName,
    },
  });

  useEffect(() => {
    form.reset({ name: initialName });
  }, [initialName, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("savings_accounts")
        .update({ name: values.name })
        .eq("id", accountId);

      if (error) throw error;

      toast.success("Compte modifié avec succès !");
      onSuccess();
    } catch (error) {
      console.error("Error updating savings account:", error);
      toast.error("Erreur lors de la modification du compte");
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
              <FormLabel>Nouveau nom du compte</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Épargne maison" {...field} />
              </FormControl>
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
            "Modifier le compte"
          )}
        </Button>
      </form>
    </Form>
  );
}
