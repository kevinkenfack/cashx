-- Ensure new currencies are reflected in notifications and savings goal triggers

-- Update check_savings_goal_progress function
CREATE OR REPLACE FUNCTION public.check_savings_goal_progress()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  progress_percent NUMERIC;
  currency_symbol TEXT;
BEGIN
  -- Get user's currency (default to EUR if not set)
  SELECT COALESCE((SELECT currency FROM profiles WHERE id = NEW.user_id), 'EUR') INTO currency_symbol;
  
  -- Convert currency code to symbol
  currency_symbol := CASE currency_symbol
    WHEN 'EUR' THEN '€'
    WHEN 'USD' THEN '$'
    WHEN 'GBP' THEN '£'
    WHEN 'XAF' THEN 'FCFA'
    WHEN 'XOF' THEN 'FCFA'
    WHEN 'NGN' THEN '₦'
    ELSE currency_symbol
  END;
  
  -- Calculate progress percentage
  progress_percent := (NEW.current_amount / NULLIF(NEW.target_amount, 0)) * 100;
  
  -- Check if goal is completed (100%)
  IF progress_percent >= 100 AND (OLD.current_amount / NULLIF(OLD.target_amount, 0)) * 100 < 100 THEN
    PERFORM create_notification(
      NEW.user_id,
      '🎉 Objectif atteint !',
      'Félicitations ! Vous avez atteint votre objectif "' || NEW.name || '" de ' || NEW.target_amount || currency_symbol || '.',
      'goal',
      NEW.id
    );
  ELSIF progress_percent >= 75 AND (OLD.current_amount / NULLIF(OLD.target_amount, 0)) * 100 < 75 THEN
    PERFORM create_notification(
      NEW.user_id,
      '🎯 Presque là !',
      'Votre objectif "' || NEW.name || '" est à 75% ! Plus que ' || (NEW.target_amount - NEW.current_amount) || currency_symbol || ' pour atteindre ' || NEW.target_amount || currency_symbol || '.',
      'goal',
      NEW.id
    );
  ELSIF progress_percent >= 50 AND (OLD.current_amount / NULLIF(OLD.target_amount, 0)) * 100 < 50 THEN
    PERFORM create_notification(
      NEW.user_id,
      '💪 À mi-chemin !',
      'Vous avez atteint 50% de votre objectif "' || NEW.name || '" ! Vous avez économisé ' || NEW.current_amount || currency_symbol || ' sur ' || NEW.target_amount || currency_symbol || '.',
      'goal',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Update check_low_balance function
CREATE OR REPLACE FUNCTION public.check_low_balance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  currency_symbol TEXT;
BEGIN
  -- Get user's currency (default to EUR if not set)
  SELECT COALESCE((SELECT currency FROM profiles WHERE id = NEW.user_id), 'EUR') INTO currency_symbol;
  
  -- Convert currency code to symbol
  currency_symbol := CASE currency_symbol
    WHEN 'EUR' THEN '€'
    WHEN 'USD' THEN '$'
    WHEN 'GBP' THEN '£'
    WHEN 'XAF' THEN 'FCFA'
    WHEN 'XOF' THEN 'FCFA'
    WHEN 'NGN' THEN '₦'
    ELSE currency_symbol
  END;
  
  IF NEW.balance < 100 AND OLD.balance >= 100 THEN
    PERFORM create_notification(
      NEW.user_id,
      '💰 Solde faible',
      'Attention ! Le solde de votre compte "' || NEW.name || '" est de ' || NEW.balance || currency_symbol || ' (inférieur à 100' || currency_symbol || ').',
      'low_balance',
      NEW.id
    );
  ELSIF NEW.balance < 0 AND OLD.balance >= 0 THEN
    PERFORM create_notification(
      NEW.user_id,
      '⚠️ Solde négatif',
      'Alerte ! Votre compte "' || NEW.name || '" est à découvert avec un solde de ' || NEW.balance || currency_symbol || '.',
      'alert',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Update check_large_expense function
CREATE OR REPLACE FUNCTION public.check_large_expense()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  currency_symbol TEXT;
BEGIN
  -- Get user's currency (default to EUR if not set)
  SELECT COALESCE((SELECT currency FROM profiles WHERE id = NEW.user_id), 'EUR') INTO currency_symbol;
  
  -- Convert currency code to symbol
  currency_symbol := CASE currency_symbol
    WHEN 'EUR' THEN '€'
    WHEN 'USD' THEN '$'
    WHEN 'GBP' THEN '£'
    WHEN 'XAF' THEN 'FCFA'
    WHEN 'XOF' THEN 'FCFA'
    WHEN 'NGN' THEN '₦'
    ELSE currency_symbol
  END;
  
  IF NEW.amount > 500 THEN
    PERFORM create_notification(
      NEW.user_id,
      '⚠️ Grosse dépense',
      'Une dépense importante de ' || NEW.amount || currency_symbol || ' a été enregistrée : "' || NEW.title || '".',
      'alert',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$;
