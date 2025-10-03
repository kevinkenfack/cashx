import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate } from "@/lib/format";
import { CalendarDays, Target } from "lucide-react";

interface SavingsGoalCardProps {
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  currency: string;
}

export default function SavingsGoalCard({
  name,
  targetAmount,
  currentAmount,
  deadline,
  currency,
}: SavingsGoalCardProps) {
  const percentage = (currentAmount / targetAmount) * 100;
  const remaining = targetAmount - currentAmount;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          {name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progression</span>
            <span className="font-semibold">{percentage.toFixed(0)}%</span>
          </div>
          <Progress value={percentage} className="h-2" />
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Actuel</span>
            <span className="font-medium">{formatCurrency(currentAmount, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Objectif</span>
            <span className="font-medium">{formatCurrency(targetAmount, currency)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Restant</span>
            <span className="font-medium text-primary">{formatCurrency(remaining, currency)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t">
          <CalendarDays className="h-4 w-4" />
          <span>Échéance : {formatDate(deadline)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
