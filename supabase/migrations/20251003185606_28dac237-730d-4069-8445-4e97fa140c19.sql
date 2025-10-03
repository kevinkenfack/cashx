-- Function to create notifications
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT,
  p_related_id UUID DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, message, type, related_id)
  VALUES (p_user_id, p_title, p_message, p_type, p_related_id);
END;
$$;

-- Trigger function for savings goals progress
CREATE OR REPLACE FUNCTION public.check_savings_goal_progress()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  progress_percent NUMERIC;
BEGIN
  -- Calculate progress percentage
  progress_percent := (NEW.current_amount / NULLIF(NEW.target_amount, 0)) * 100;
  
  -- Check if goal is completed (100%)
  IF progress_percent >= 100 AND (OLD.current_amount / NULLIF(OLD.target_amount, 0)) * 100 < 100 THEN
    PERFORM create_notification(
      NEW.user_id,
      '🎉 Objectif atteint !',
      'Félicitations ! Vous avez atteint votre objectif "' || NEW.name || '".',
      'goal',
      NEW.id
    );
  -- Check if goal reached 75%
  ELSIF progress_percent >= 75 AND (OLD.current_amount / NULLIF(OLD.target_amount, 0)) * 100 < 75 THEN
    PERFORM create_notification(
      NEW.user_id,
      '🎯 Presque là !',
      'Votre objectif "' || NEW.name || '" est à 75% !',
      'goal',
      NEW.id
    );
  -- Check if goal reached 50%
  ELSIF progress_percent >= 50 AND (OLD.current_amount / NULLIF(OLD.target_amount, 0)) * 100 < 50 THEN
    PERFORM create_notification(
      NEW.user_id,
      '💪 À mi-chemin !',
      'Vous avez atteint 50% de votre objectif "' || NEW.name || '" !',
      'goal',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger function for low account balance
CREATE OR REPLACE FUNCTION public.check_low_balance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Alert if balance drops below 100 (and was above before)
  IF NEW.balance < 100 AND OLD.balance >= 100 THEN
    PERFORM create_notification(
      NEW.user_id,
      '💰 Solde faible',
      'Attention ! Le solde de votre compte "' || NEW.name || '" est inférieur à 100.',
      'low_balance',
      NEW.id
    );
  -- Alert if balance becomes negative
  ELSIF NEW.balance < 0 AND OLD.balance >= 0 THEN
    PERFORM create_notification(
      NEW.user_id,
      '⚠️ Solde négatif',
      'Alerte ! Votre compte "' || NEW.name || '" est à découvert.',
      'alert',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger function for large expenses
CREATE OR REPLACE FUNCTION public.check_large_expense()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Alert if expense is greater than 500
  IF NEW.amount > 500 THEN
    PERFORM create_notification(
      NEW.user_id,
      '⚠️ Grosse dépense',
      'Une dépense importante de ' || NEW.amount || ' a été enregistrée : "' || NEW.title || '".',
      'alert',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create triggers
CREATE TRIGGER savings_goal_progress_trigger
AFTER UPDATE ON public.savings_goals
FOR EACH ROW
WHEN (OLD.current_amount IS DISTINCT FROM NEW.current_amount)
EXECUTE FUNCTION public.check_savings_goal_progress();

CREATE TRIGGER low_balance_trigger
AFTER UPDATE ON public.accounts
FOR EACH ROW
WHEN (OLD.balance IS DISTINCT FROM NEW.balance)
EXECUTE FUNCTION public.check_low_balance();

CREATE TRIGGER large_expense_trigger
AFTER INSERT ON public.expenses
FOR EACH ROW
EXECUTE FUNCTION public.check_large_expense();