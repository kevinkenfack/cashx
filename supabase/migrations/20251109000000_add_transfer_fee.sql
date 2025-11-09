-- Add fee column to transfers table
-- This allows tracking transfer fees (e.g., withdrawal fees from Orange Money to Cash)

-- Add fee column (default 0 for existing transfers)
ALTER TABLE public.transfers 
ADD COLUMN IF NOT EXISTS fee numeric(14,2) NOT NULL DEFAULT 0 CHECK (fee >= 0);

-- Add comment to explain the fee column
COMMENT ON COLUMN public.transfers.fee IS 'Transfer fee amount (e.g., withdrawal fees). This amount is deducted from the source account in addition to the transfer amount.';
