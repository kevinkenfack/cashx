import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import CreateSavingsAccountForm from "@/components/savings/CreateSavingsAccountForm";
import TransferToSavingsForm from "@/components/savings/TransferToSavingsForm";
import EditSavingsAccountForm from "@/components/savings/EditSavingsAccountForm";
import { formatCurrency } from "@/lib/format";
import { Loader2, PiggyBank, Plus, ArrowDownToLine, Trash2, Pencil } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog";

interface SavingsAccount {
  id: string;
  name: string;
  balance: number;
}

interface SavingsTransaction {
  id: string;
  amount: number;
  type: string;
  date: string;
  savings_account_id: string;
  source_account_id: string;
}

export default function Savings() {
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("EUR");
  const [savingsAccounts, setSavingsAccounts] = useState<SavingsAccount[]>([]);
  const [transactions, setTransactions] = useState<SavingsTransaction[]>([]);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountToEdit, setAccountToEdit] = useState<SavingsAccount | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [profileResult, accountsResult, transactionsResult] = await Promise.all([
        supabase.from("profiles").select("currency").eq("id", user.id).single(),
        supabase.from("savings_accounts").select("*").eq("user_id", user.id),
        supabase
          .from("savings_transactions")
          .select("*")
          .eq("user_id", user.id)
          .order("date", { ascending: false })
          .limit(10),
      ]);

      if (profileResult.data) setCurrency(profileResult.data.currency);
      if (accountsResult.data) setSavingsAccounts(accountsResult.data);
      if (transactionsResult.data) setTransactions(transactionsResult.data);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!selectedAccountId) return;

    try {
      const { error } = await supabase
        .from("savings_accounts")
        .delete()
        .eq("id", selectedAccountId);

      if (error) throw error;

      toast.success("Compte supprimé avec succès !");
      setDeleteDialogOpen(false);
      setSelectedAccountId(null);
      loadData();
    } catch (error) {
      console.error("Error deleting account:", error);
      toast.error("Erreur lors de la suppression");
    }
  };

  const totalSavings = savingsAccounts.reduce((sum, acc) => sum + Number(acc.balance), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Épargne</h1>
        <p className="text-muted-foreground mt-1">
          Gérez vos comptes d'épargne et vos transferts
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5" />
            Total Épargne
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-10 w-40" />
          ) : (
            <p className="text-3xl font-bold">{formatCurrency(totalSavings, currency)}</p>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="accounts" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="accounts">Comptes d'épargne</TabsTrigger>
          <TabsTrigger value="transactions">Historique</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {isMobile ? (
              <Sheet open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
                <SheetTrigger asChild>
                  <Button className="w-full sm:w-auto">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouveau compte
                  </Button>
                </SheetTrigger>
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
                      <h2 className="text-xl font-semibold">Créer un compte d'épargne</h2>
                    </div>
                    <div className="px-6 pb-6">
                      <CreateSavingsAccountForm
                        onSuccess={() => {
                          setAccountDialogOpen(false);
                          loadData();
                        }}
                      />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <Dialog open={accountDialogOpen} onOpenChange={setAccountDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouveau compte
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Créer un compte d'épargne</DialogTitle>
                  </DialogHeader>
                  <CreateSavingsAccountForm
                    onSuccess={() => {
                      setAccountDialogOpen(false);
                      loadData();
                    }}
                  />
                </DialogContent>
              </Dialog>
            )}

            {isMobile ? (
              <Sheet open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <ArrowDownToLine className="mr-2 h-4 w-4" />
                    Transférer vers l'épargne
                  </Button>
                </SheetTrigger>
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
                      <h2 className="text-xl font-semibold">Transférer vers l'épargne</h2>
                    </div>
                    <div className="px-6 pb-6">
                      <TransferToSavingsForm
                        onSuccess={() => {
                          setTransferDialogOpen(false);
                          loadData();
                        }}
                      />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            ) : (
              <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-auto">
                    <ArrowDownToLine className="mr-2 h-4 w-4" />
                    Transférer vers l'épargne
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Transférer vers l'épargne</DialogTitle>
                  </DialogHeader>
                  <TransferToSavingsForm
                    onSuccess={() => {
                      setTransferDialogOpen(false);
                      loadData();
                    }}
                  />
                </DialogContent>
              </Dialog>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-8 w-8" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-28" />
                  </CardContent>
                </Card>
              ))
            ) : savingsAccounts.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-10">
                  <PiggyBank className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Aucun compte d'épargne pour le moment
                  </p>
                </CardContent>
              </Card>
            ) : (
              savingsAccounts.map((account) => (
              <Card key={account.id}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 gap-2">
                  <CardTitle className="text-lg truncate" title={account.name}>
                    {account.name}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setAccountToEdit(account);
                        setEditDialogOpen(true);
                      }}
                      aria-label="Renommer le compte"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedAccountId(account.id);
                        setDeleteDialogOpen(true);
                      }}
                      aria-label="Supprimer le compte"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {formatCurrency(account.balance, currency)}
                  </p>
                </CardContent>
              </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Historique des transferts</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="whitespace-nowrap">Date</TableHead>
                      <TableHead className="whitespace-nowrap">Type</TableHead>
                      <TableHead className="whitespace-nowrap">Montant</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="whitespace-nowrap">
                          {new Date(transaction.date).toLocaleDateString("fr-FR")}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {transaction.type === "deposit" ? "Dépôt" : "Retrait"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {formatCurrency(transaction.amount, currency)}
                        </TableCell>
                      </TableRow>
                    ))}

                    {transactions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center text-muted-foreground">
                          Aucune transaction pour le moment
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteAccount}
        title="Supprimer ce compte d'épargne ?"
        description="Cette action est irréversible. Toutes les données associées à ce compte seront perdues."
      />

      {accountToEdit && (
        isMobile ? (
          <Sheet
            open={editDialogOpen}
            onOpenChange={(open) => {
              setEditDialogOpen(open);
              if (!open) {
                setAccountToEdit(null);
              }
            }}
          >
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
                  <h2 className="text-xl font-semibold">Renommer le compte</h2>
                </div>
                <div className="px-6 pb-6">
                  <EditSavingsAccountForm
                    accountId={accountToEdit.id}
                    initialName={accountToEdit.name}
                    onSuccess={() => {
                      setEditDialogOpen(false);
                      setAccountToEdit(null);
                      loadData();
                    }}
                  />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        ) : (
          <Dialog
            open={editDialogOpen}
            onOpenChange={(open) => {
              setEditDialogOpen(open);
              if (!open) {
                setAccountToEdit(null);
              }
            }}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Renommer le compte</DialogTitle>
              </DialogHeader>
              <EditSavingsAccountForm
                accountId={accountToEdit.id}
                initialName={accountToEdit.name}
                onSuccess={() => {
                  setEditDialogOpen(false);
                  setAccountToEdit(null);
                  loadData();
                }}
              />
            </DialogContent>
          </Dialog>
        )
      )}
    </div>
  );
}
